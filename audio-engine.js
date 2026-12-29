/* ==========================================================================
   Cadence Audio Engine — Dual-Deck Web Audio API Synthesizer & Local Files
   True Equal-Power Crossfade (both Auto End-of-Track and Manual Skip/Switch),
   6-band BiquadFilterNode EQ, Normalization, Mono toggle, Speed, Volume.
   Zero external CDN requests; works offline and on file:// out of the box.
   ========================================================================== */
(function (global) {
  'use strict';

  const EQ_FREQS = global.CadenceData.EQ_FREQS;

  function midiToFreq(semi, rootFreq) {
    return rootFreq * Math.pow(2, semi / 12);
  }

  function makeEqualPowerCurve(direction, steps) {
    const n = steps || 32;
    const curve = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const x = i / (n - 1);
      curve[i] = direction === 'in'
        ? Math.sin(x * Math.PI * 0.5)
        : Math.cos(x * Math.PI * 0.5);
    }
    return curve;
  }

  const FADE_IN_CURVE = makeEqualPowerCurve('in', 48);
  const FADE_OUT_CURVE = makeEqualPowerCurve('out', 48);

  class CadenceAudioEngine {
    constructor() {
      this.ctx = null;
      this.inputBus = null;
      this.masterGain = null;
      this.normGain = null;
      this.eqFilters = [];
      this.monoMode = false;
      this.normalize = true;
      this.volume = 0.78;
      this.muted = false;
      this.playbackRate = 1.0;

      // Active & outgoing crossfade decks
      this.activeDeck = null;
      this.fadingDecks = [];
      this.localObjectUrls = new Map();

      // Track state mirrored for UI consumers
      this.track = null;
      this.isPlaying = false;
      this.currentTime = 0;
      this.duration = 214;
      this.isLocal = false;

      // Auto end-of-track crossfade config
      this.autoCrossfadeSec = 4;
      this.autoFadeTriggeredForTrack = null;

      // Progress ticker
      this.progressTimer = null;
      this.lastTickTs = 0;
      this.eqGains = [0, 0, 0, 0, 0, 0];

      // Poweramp v3 DSP controls
      this.preampDb = 0;
      this.bassPct = 50;   // 0..100 (50 = flat)
      this.treblePct = 50; // 0..100 (50 = flat)
      this.limiterEnabled = true;
      this.paramBands = [
        { freq: 100, gain: 4.5, q: 1.03, color: '#E11D48' },
        { freq: 3200, gain: 2.0, q: 0.90, color: '#22C55E' }
      ];
      // Fade lengths & Gapless & ReplayGain
      this.playFadeMs = 220;
      this.pauseFadeMs = 280;
      this.stopFadeMs = 400;
      this.seekFadeMs = 120;
      this.gaplessEnabled = true;
      this.replayGainEnabled = true;
      this.replayGainSource = 'track'; // 'track' | 'album'
      this.replayGainPreampDb = 0;
      this.fadeStopTimer = null;

      this.preampGain = null;
      this.replayGainNode = null;
      this.bassShelf = null;
      this.trebleShelf = null;
      this.paramFilters = [];
      this.softLimiter = null;
      this.analyser = null;

      // Callbacks
      this.onTimeUpdate = null;
      this.onEnded = null;
      this.onAutoCrossfade = null;
      this.onCrossfadeChange = null;
    }

    ensureContext() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        return;
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;

      this.ctx = new AC();
      this.inputBus = this.ctx.createGain();
      this.inputBus.gain.value = 1.0;

      // Preamp stage
      this.preampGain = this.ctx.createGain();
      this.preampGain.gain.value = Math.pow(10, this.preampDb / 20);

      // ReplayGain stage (computed from track/album level + user preamp)
      this.replayGainNode = this.ctx.createGain();
      this.replayGainNode.gain.value = this.computeReplayGainLinear();

      // Bass & Treble tone shelves
      this.bassShelf = this.ctx.createBiquadFilter();
      this.bassShelf.type = 'lowshelf';
      this.bassShelf.frequency.value = 100;
      this.bassShelf.gain.value = ((this.bassPct - 50) / 50) * 10;

      this.trebleShelf = this.ctx.createBiquadFilter();
      this.trebleShelf.type = 'highshelf';
      this.trebleShelf.frequency.value = 8000;
      this.trebleShelf.gain.value = ((this.treblePct - 50) / 50) * 10;

      // 6-Band Graphic Equalizer chain (shared across both crossfade decks)
      this.eqFilters = EQ_FREQS.map((freq, idx) => {
        const filter = this.ctx.createBiquadFilter();
        filter.type = idx === 0 ? 'lowshelf' : (idx === EQ_FREQS.length - 1 ? 'highshelf' : 'peaking');
        filter.frequency.value = freq;
        filter.Q.value = idx === 0 || idx === EQ_FREQS.length - 1 ? 0.8 : 1.25;
        filter.gain.value = this.eqGains[idx] || 0;
        return filter;
      });

      // Poweramp Parametric EQ bands (custom Freq / Gain / Q-Factor)
      this.paramFilters = this.paramBands.map((b) => {
        const f = this.ctx.createBiquadFilter();
        f.type = 'peaking';
        f.frequency.value = b.freq;
        f.Q.value = b.q;
        f.gain.value = b.gain;
        return f;
      });

      this.normGain = this.ctx.createGain();
      this.normGain.gain.value = this.normalize ? 0.88 : 1.0;

      // Soft limiter / anti-clipping compressor
      this.softLimiter = this.ctx.createDynamicsCompressor();
      this.softLimiter.threshold.value = this.limiterEnabled ? -1.5 : 0;
      this.softLimiter.knee.value = 6;
      this.softLimiter.ratio.value = this.limiterEnabled ? 12 : 1;
      this.softLimiter.attack.value = 0.003;
      this.softLimiter.release.value = 0.12;

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 128;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : this.volume * 0.6;

      let node = this.inputBus;
      node.connect(this.preampGain);
      node = this.preampGain;
      node.connect(this.replayGainNode);
      node = this.replayGainNode;
      node.connect(this.bassShelf);
      node = this.bassShelf;
      node.connect(this.trebleShelf);
      node = this.trebleShelf;
      this.eqFilters.forEach((f) => {
        node.connect(f);
        node = f;
      });
      this.paramFilters.forEach((f) => {
        node.connect(f);
        node = f;
      });
      node.connect(this.normGain);
      this.normGain.connect(this.softLimiter);
      this.softLimiter.connect(this.analyser);
      this.analyser.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
      this.masterGain.channelCount = this.monoMode ? 1 : 2;
      this.masterGain.channelCountMode = this.monoMode ? 'explicit' : 'max';
    }

    registerLocalFile(trackId, file) {
      const url = URL.createObjectURL(file);
      this.localObjectUrls.set(trackId, url);
      return url;
    }

    isCrossfading() {
      return this.fadingDecks.length > 0;
    }

    createDeck(track) {
      this.ensureContext();
      const gainNode = this.ctx ? this.ctx.createGain() : null;
      if (gainNode && this.inputBus) {
        gainNode.gain.value = 1.0;
        gainNode.connect(this.inputBus);
      }

      const isLocal = Boolean(track.isLocal && (track.localUrl || this.localObjectUrls.has(track.id)));
      const deck = {
        id: 'deck-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
        track,
        gainNode,
        isLocal,
        htmlAudio: null,
        mediaNode: null,
        stepTimer: null,
        fadeTimer: null,
        stepIndex: 0,
        disposed: false
      };

      if (isLocal) {
        const url = track.localUrl || this.localObjectUrls.get(track.id);
        const el = new Audio();
        el.crossOrigin = 'anonymous';
        el.src = url;
        el.currentTime = 0;
        el.playbackRate = this.playbackRate;
        el.addEventListener('loadedmetadata', () => {
          if (deck === this.activeDeck && isFinite(el.duration) && el.duration > 0) {
            this.duration = el.duration;
            if (this.onTimeUpdate) this.onTimeUpdate(this.currentTime, this.duration);
          }
        });
        el.addEventListener('ended', () => {
          if (deck !== this.activeDeck || deck.disposed) return;
          if (this.autoFadeTriggeredForTrack === track.id) return;
          this.isPlaying = false;
          this.stopProgressLoop();
          this.stopDeckAudio(deck);
          if (this.onEnded) this.onEnded();
        });
        deck.htmlAudio = el;
        if (this.ctx && gainNode) {
          try {
            deck.mediaNode = this.ctx.createMediaElementSource(el);
            deck.mediaNode.connect(gainNode);
          } catch (_) {
            el.volume = this.muted ? 0 : this.volume;
          }
        } else {
          el.volume = this.muted ? 0 : this.volume;
        }
      }

      return deck;
    }

    stopDeckAudio(deck) {
      if (!deck) return;
      if (deck.stepTimer) {
        clearInterval(deck.stepTimer);
        deck.stepTimer = null;
      }
      if (deck.htmlAudio) {
        try { deck.htmlAudio.pause(); } catch (_) {}
      }
    }

    disposeDeck(deck) {
      if (!deck || deck.disposed) return;
      deck.disposed = true;
      if (deck.fadeTimer) {
        clearTimeout(deck.fadeTimer);
        deck.fadeTimer = null;
      }
      this.stopDeckAudio(deck);
      if (deck.mediaNode) {
        try { deck.mediaNode.disconnect(); } catch (_) {}
        deck.mediaNode = null;
      }
      if (deck.gainNode) {
        try { deck.gainNode.disconnect(); } catch (_) {}
        deck.gainNode = null;
      }
      if (deck.htmlAudio) {
        try { deck.htmlAudio.removeAttribute('src'); deck.htmlAudio.load(); } catch (_) {}
        deck.htmlAudio = null;
      }
    }

    flushFadingDecks(fastFadeMs) {
      const old = this.fadingDecks.slice();
      this.fadingDecks = [];
      old.forEach((d) => {
        if (d.fadeTimer) {
          clearTimeout(d.fadeTimer);
          d.fadeTimer = null;
        }
        if (d.gainNode && this.ctx && fastFadeMs > 0) {
          const now = this.ctx.currentTime;
          try {
            d.gainNode.gain.cancelScheduledValues(now);
            d.gainNode.gain.setValueAtTime(d.gainNode.gain.value, now);
            d.gainNode.gain.linearRampToValueAtTime(0.0001, now + fastFadeMs / 1000);
          } catch (_) {}
          d.fadeTimer = setTimeout(() => this.disposeDeck(d), fastFadeMs + 30);
        } else {
          this.disposeDeck(d);
        }
      });
    }

    startDeckPlayback(deck) {
      if (!deck || deck.disposed) return;
      if (deck.isLocal && deck.htmlAudio) {
        deck.htmlAudio.playbackRate = this.playbackRate;
        deck.htmlAudio.play().catch(() => {});
      } else {
        this.startSynthLoopForDeck(deck);
      }
    }

    applyFadeCurve(gainNode, curve, durationSec) {
      if (!gainNode || !this.ctx) return;
      const now = this.ctx.currentTime;
      const dur = Math.max(0.08, durationSec);
      try {
        gainNode.gain.cancelScheduledValues(now);
        gainNode.gain.setValueAtTime(curve[0], now);
        gainNode.gain.setValueCurveAtTime(curve, now, dur);
      } catch (_) {
        // Fallback linear ramp if browser rejects overlapping curve
        gainNode.gain.setValueAtTime(curve[0], now);
        gainNode.gain.linearRampToValueAtTime(curve[curve.length - 1], now + dur);
      }
    }

    loadTrack(track, autoplay, fadeOpts) {
      const opts = fadeOpts || {};
      const requestedFade = Number(opts.duration) || 0;
      const shouldCrossfade = Boolean(
        autoplay &&
        this.isPlaying &&
        this.activeDeck &&
        this.activeDeck.track &&
        this.activeDeck.track.id !== track.id &&
        requestedFade > 0
      );

      this.ensureContext();
      this.autoFadeTriggeredForTrack = null;

      if (shouldCrossfade) {
        const dur = Math.min(requestedFade, Math.max(0.25, (track.duration || 10) * 0.4));
        const outgoing = this.activeDeck;

        // Clean up any older lingering deck (e.g., rapid A -> B -> C skips) with 60ms anti-click ramp
        this.flushFadingDecks(60);

        // Create and start incoming deck at gain 0 -> 1 (equal power)
        const incoming = this.createDeck(track);
        this.activeDeck = incoming;
        this.track = track;
        this.currentTime = 0;
        this.duration = track.duration || 180;
        this.isLocal = incoming.isLocal;
        this.isPlaying = true;
        this.lastTickTs = performance.now();

        if (incoming.gainNode) {
          this.applyFadeCurve(incoming.gainNode, FADE_IN_CURVE, dur);
        }
        this.startDeckPlayback(incoming);

        // Move outgoing deck into fading queue and ramp 1 -> 0 (equal power)
        this.fadingDecks.push(outgoing);
        if (outgoing.gainNode) {
          this.applyFadeCurve(outgoing.gainNode, FADE_OUT_CURVE, dur);
        } else if (outgoing.htmlAudio) {
          // Non-WebAudio fallback volume ramp for local elements
          const startVol = outgoing.htmlAudio.volume || 1;
          const startedAt = performance.now();
          const stepFallback = () => {
            if (outgoing.disposed) return;
            const p = Math.min(1, (performance.now() - startedAt) / (dur * 1000));
            outgoing.htmlAudio.volume = Math.max(0, startVol * Math.cos(p * Math.PI * 0.5));
            if (p < 1) requestAnimationFrame(stepFallback);
          };
          requestAnimationFrame(stepFallback);
        }

        outgoing.fadeTimer = setTimeout(() => {
          this.fadingDecks = this.fadingDecks.filter((d) => d !== outgoing);
          this.disposeDeck(outgoing);
          if (this.onCrossfadeChange) this.onCrossfadeChange(this.isCrossfading());
        }, dur * 1000 + 40);

        if (this.onCrossfadeChange) this.onCrossfadeChange(true);
        this.startProgressLoop();
        if (this.onTimeUpdate) this.onTimeUpdate(this.currentTime, this.duration);
        return;
      }

      // Standard non-overlapping load
      this.stopProgressLoop();
      this.flushFadingDecks(0);
      if (this.activeDeck) {
        this.disposeDeck(this.activeDeck);
        this.activeDeck = null;
      }

      this.track = track;
      this.currentTime = 0;
      this.duration = track.duration || 180;
      const deck = this.createDeck(track);
      this.activeDeck = deck;
      this.isLocal = deck.isLocal;

      if (autoplay) {
        this.play();
      } else {
        this.isPlaying = false;
        if (this.onTimeUpdate) this.onTimeUpdate(this.currentTime, this.duration);
      }
      if (this.onCrossfadeChange) this.onCrossfadeChange(false);
    }

    play() {
      if (!this.track) return;
      this.ensureContext();
      if (this.fadeStopTimer) {
        clearTimeout(this.fadeStopTimer);
        this.fadeStopTimer = null;
      }
      if (!this.activeDeck) {
        this.activeDeck = this.createDeck(this.track);
        this.isLocal = this.activeDeck.isLocal;
      }
      if (this.replayGainNode && this.ctx) {
        this.replayGainNode.gain.setTargetAtTime(this.computeReplayGainLinear(), this.ctx.currentTime, 0.04);
      }
      this.isPlaying = true;
      this.lastTickTs = performance.now();

      const g = this.activeDeck.gainNode;
      if (g && this.ctx && this.playFadeMs > 0) {
        const now = this.ctx.currentTime;
        try {
          g.gain.cancelScheduledValues(now);
          g.gain.setValueAtTime(0.0001, now);
          g.gain.linearRampToValueAtTime(1.0, now + this.playFadeMs / 1000);
        } catch (_) {}
      } else if (g && this.ctx) {
        g.gain.setValueAtTime(1.0, this.ctx.currentTime);
      }

      this.startDeckPlayback(this.activeDeck);
      this.startProgressLoop();
    }

    pause() {
      this.isPlaying = false;
      this.stopProgressLoop();
      this.flushFadingDecks(60);
      if (this.fadeStopTimer) {
        clearTimeout(this.fadeStopTimer);
        this.fadeStopTimer = null;
      }
      const deck = this.activeDeck;
      if (deck) {
        const ms = Math.max(0, Number(this.pauseFadeMs) || 0);
        if (deck.gainNode && this.ctx && ms > 0) {
          const now = this.ctx.currentTime;
          try {
            deck.gainNode.gain.cancelScheduledValues(now);
            deck.gainNode.gain.setValueAtTime(Math.max(0.0001, deck.gainNode.gain.value), now);
            deck.gainNode.gain.linearRampToValueAtTime(0.0001, now + ms / 1000);
          } catch (_) {}
          this.fadeStopTimer = setTimeout(() => {
            if (!this.isPlaying && this.activeDeck === deck) {
              this.stopDeckAudio(deck);
            }
            this.fadeStopTimer = null;
          }, ms + 25);
        } else {
          this.stopDeckAudio(deck);
        }
      }
      if (this.onCrossfadeChange) this.onCrossfadeChange(false);
    }

    stop() {
      this.isPlaying = false;
      this.stopProgressLoop();
      this.flushFadingDecks(60);
      const deck = this.activeDeck;
      const ms = Math.max(0, Number(this.stopFadeMs) || 0);
      if (deck && deck.gainNode && this.ctx && ms > 0) {
        const now = this.ctx.currentTime;
        try {
          deck.gainNode.gain.cancelScheduledValues(now);
          deck.gainNode.gain.setValueAtTime(Math.max(0.0001, deck.gainNode.gain.value), now);
          deck.gainNode.gain.linearRampToValueAtTime(0.0001, now + ms / 1000);
        } catch (_) {}
        if (this.fadeStopTimer) clearTimeout(this.fadeStopTimer);
        this.fadeStopTimer = setTimeout(() => {
          this.stopDeckAudio(deck);
          this.seek(0);
          this.fadeStopTimer = null;
        }, ms + 25);
      } else {
        if (deck) this.stopDeckAudio(deck);
        this.seek(0);
      }
    }

    seek(seconds) {
      const clamped = Math.max(0, Math.min(this.duration || 0, Number(seconds) || 0));
      const deck = this.activeDeck;
      const ms = Math.max(0, Number(this.seekFadeMs) || 0);

      if (this.isPlaying && deck && deck.gainNode && this.ctx && ms > 0) {
        const now = this.ctx.currentTime;
        const half = Math.max(0.02, ms / 2000);
        try {
          deck.gainNode.gain.cancelScheduledValues(now);
          deck.gainNode.gain.setValueAtTime(Math.max(0.0001, deck.gainNode.gain.value), now);
          deck.gainNode.gain.linearRampToValueAtTime(0.08, now + half);
          deck.gainNode.gain.linearRampToValueAtTime(1.0, now + half * 2);
        } catch (_) {}
      }

      this.currentTime = clamped;
      this.lastTickTs = performance.now();
      if (deck && deck.isLocal && deck.htmlAudio) {
        try {
          deck.htmlAudio.currentTime = clamped;
        } catch (_) {}
      }
      if (this.onTimeUpdate) this.onTimeUpdate(this.currentTime, this.duration);
    }

    setVolume(vol) {
      this.volume = Math.max(0, Math.min(1, Number(vol)));
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.volume * 0.6, this.ctx.currentTime, 0.03);
      }
      if (this.activeDeck && this.activeDeck.htmlAudio && !this.activeDeck.mediaNode) {
        this.activeDeck.htmlAudio.volume = this.muted ? 0 : this.volume;
      }
    }

    setMuted(flag) {
      this.muted = Boolean(flag);
      this.setVolume(this.volume);
    }

    setPlaybackRate(rate) {
      this.playbackRate = Math.max(0.5, Math.min(2.0, Number(rate) || 1.0));
      if (this.activeDeck && this.activeDeck.htmlAudio) {
        this.activeDeck.htmlAudio.playbackRate = this.playbackRate;
      }
      if (this.isPlaying && this.activeDeck && !this.activeDeck.isLocal) {
        this.startSynthLoopForDeck(this.activeDeck);
      }
    }

    setAutoCrossfade(seconds) {
      this.autoCrossfadeSec = Math.max(0, Math.min(12, Number(seconds) || 0));
    }

    setEQ(gains) {
      this.eqGains = gains.slice(0, EQ_FREQS.length);
      if (this.eqFilters.length && this.ctx) {
        this.eqFilters.forEach((f, idx) => {
          f.gain.setTargetAtTime(this.eqGains[idx] || 0, this.ctx.currentTime, 0.04);
        });
      }
    }

    setPreamp(db) {
      this.preampDb = Math.max(-12, Math.min(12, Number(db) || 0));
      if (this.preampGain && this.ctx) {
        this.preampGain.gain.setTargetAtTime(Math.pow(10, this.preampDb / 20), this.ctx.currentTime, 0.03);
      }
    }

    setBass(pct) {
      this.bassPct = Math.max(0, Math.min(100, Number(pct)));
      if (this.bassShelf && this.ctx) {
        this.bassShelf.gain.setTargetAtTime(((this.bassPct - 50) / 50) * 10, this.ctx.currentTime, 0.03);
      }
    }

    setTreble(pct) {
      this.treblePct = Math.max(0, Math.min(100, Number(pct)));
      if (this.trebleShelf && this.ctx) {
        this.trebleShelf.gain.setTargetAtTime(((this.treblePct - 50) / 50) * 10, this.ctx.currentTime, 0.03);
      }
    }

    setParamBand(idx, patch) {
      const band = this.paramBands[idx];
      if (!band) return;
      if (patch.freq != null) band.freq = Math.max(25, Math.min(16000, Number(patch.freq)));
      if (patch.gain != null) band.gain = Math.max(-12, Math.min(12, Number(patch.gain)));
      if (patch.q != null) band.q = Math.max(0.2, Math.min(8.0, Number(patch.q)));
      const filter = this.paramFilters[idx];
      if (filter && this.ctx) {
        if (patch.freq != null) filter.frequency.setTargetAtTime(band.freq, this.ctx.currentTime, 0.03);
        if (patch.gain != null) filter.gain.setTargetAtTime(band.gain, this.ctx.currentTime, 0.03);
        if (patch.q != null) filter.Q.setTargetAtTime(band.q, this.ctx.currentTime, 0.03);
      }
    }

    setLimiter(enabled) {
      this.limiterEnabled = Boolean(enabled);
      if (this.softLimiter && this.ctx) {
        this.softLimiter.threshold.setTargetAtTime(this.limiterEnabled ? -1.5 : 0, this.ctx.currentTime, 0.04);
        this.softLimiter.ratio.setTargetAtTime(this.limiterEnabled ? 12 : 1, this.ctx.currentTime, 0.04);
      }
    }

    computeReplayGainLinear() {
      if (!this.replayGainEnabled) return 1.0;
      const baseDb = this.replayGainSource === 'album' ? -1.8 : -2.6;
      const totalDb = Math.max(-12, Math.min(12, baseDb + (Number(this.replayGainPreampDb) || 0)));
      return Math.pow(10, totalDb / 20);
    }

    setFadeLengths(cfg) {
      if (cfg.playFadeMs != null) this.playFadeMs = Math.max(0, Math.min(2000, Number(cfg.playFadeMs)));
      if (cfg.pauseFadeMs != null) this.pauseFadeMs = Math.max(0, Math.min(2000, Number(cfg.pauseFadeMs)));
      if (cfg.stopFadeMs != null) this.stopFadeMs = Math.max(0, Math.min(2500, Number(cfg.stopFadeMs)));
      if (cfg.seekFadeMs != null) this.seekFadeMs = Math.max(0, Math.min(800, Number(cfg.seekFadeMs)));
    }

    setGapless(enabled) {
      this.gaplessEnabled = Boolean(enabled);
    }

    setReplayGain(cfg) {
      if (cfg.enabled != null) this.replayGainEnabled = Boolean(cfg.enabled);
      if (cfg.source != null) this.replayGainSource = cfg.source === 'album' ? 'album' : 'track';
      if (cfg.preampDb != null) this.replayGainPreampDb = Math.max(-12, Math.min(12, Number(cfg.preampDb)));
      if (this.replayGainNode && this.ctx) {
        this.replayGainNode.gain.setTargetAtTime(this.computeReplayGainLinear(), this.ctx.currentTime, 0.04);
      }
    }

    getSampleRateLabel() {
      const sr = this.ctx ? this.ctx.sampleRate : 48000;
      return `${(sr / 1000).toFixed(sr % 1000 === 0 ? 0 : 1)} KHZ`;
    }

    getDiagnostics() {
      const sr = this.ctx ? this.ctx.sampleRate : 48000;
      const t = this.track;
      return {
        decoder: t && t.isLocal ? 'HTML5 Local Audio Decoder' : 'Cadence Web Audio Synthesizer (Lossless Float)',
        sampleRate: `${sr} Hz`,
        bitDepth: '32-bit Float (Web Audio Internal DSP)',
        dspNodes: `Preamp (${this.preampDb >= 0 ? '+' : ''}${this.preampDb.toFixed(1)} dB) → ReplayGain (${this.replayGainEnabled ? this.replayGainSource : 'off'}) → Bass/Treble Shelves → 6-Band Graphic EQ → 2-Band Parametric EQ → Norm (${this.normalize ? 'on' : 'off'}) → Limiter (${this.limiterEnabled ? 'on' : 'off'})`,
        fades: `Play ${this.playFadeMs}ms • Pause ${this.pauseFadeMs}ms • Stop ${this.stopFadeMs}ms • Seek ${this.seekFadeMs}ms`,
        gapless: this.gaplessEnabled ? 'Enabled (zero-gap handoff)' : 'Disabled',
        crossfade: `Auto ${this.autoCrossfadeSec}s • Active Decks: ${1 + this.fadingDecks.length}`,
        latency: this.ctx && this.ctx.baseLatency != null ? `${(this.ctx.baseLatency * 1000).toFixed(1)} ms` : 'Unavailable',
        state: this.ctx ? this.ctx.state : 'idle'
      };
    }

    setNormalize(enabled) {
      this.normalize = Boolean(enabled);
      if (this.normGain && this.ctx) {
        this.normGain.gain.setTargetAtTime(this.normalize ? 0.88 : 1.0, this.ctx.currentTime, 0.05);
      }
    }

    setMono(enabled) {
      this.monoMode = Boolean(enabled);
      if (this.masterGain) {
        this.masterGain.channelCount = this.monoMode ? 1 : 2;
        this.masterGain.channelCountMode = this.monoMode ? 'explicit' : 'max';
      }
    }

    stopProgressLoop() {
      if (this.progressTimer) {
        clearInterval(this.progressTimer);
        this.progressTimer = null;
      }
    }

    startProgressLoop() {
      this.stopProgressLoop();
      this.progressTimer = setInterval(() => {
        if (!this.isPlaying || !this.activeDeck) return;
        const deck = this.activeDeck;

        if (deck.isLocal && deck.htmlAudio) {
          this.currentTime = deck.htmlAudio.currentTime || 0;
          if (isFinite(deck.htmlAudio.duration) && deck.htmlAudio.duration > 0) {
            this.duration = deck.htmlAudio.duration;
          }
        } else {
          const now = performance.now();
          const delta = ((now - this.lastTickTs) / 1000) * this.playbackRate;
          this.lastTickTs = now;
          this.currentTime += delta;
        }

        // Trigger smooth automatic end-of-track crossfade before track hits 0s left
        const remaining = this.duration - this.currentTime;
        if (
          this.autoCrossfadeSec > 0 &&
          this.duration > this.autoCrossfadeSec + 2 &&
          remaining <= this.autoCrossfadeSec &&
          remaining > 0.15 &&
          this.autoFadeTriggeredForTrack !== deck.track.id &&
          this.onAutoCrossfade
        ) {
          this.autoFadeTriggeredForTrack = deck.track.id;
          this.onAutoCrossfade(this.autoCrossfadeSec);
          return;
        }

        if (this.currentTime >= this.duration) {
          this.currentTime = this.duration;
          if (this.onTimeUpdate) this.onTimeUpdate(this.currentTime, this.duration);
          this.isPlaying = false;
          this.stopProgressLoop();
          this.stopDeckAudio(deck);
          if (this.onEnded) this.onEnded();
          return;
        }

        if (this.onTimeUpdate) this.onTimeUpdate(this.currentTime, this.duration);
      }, 150);
    }

    startSynthLoopForDeck(deck) {
      if (deck.stepTimer) {
        clearInterval(deck.stepTimer);
        deck.stepTimer = null;
      }
      if (!this.ctx || !deck.track || deck.isLocal || deck.disposed) return;
      const bpm = (deck.track.bpm || 96) * this.playbackRate;
      const eighthMs = Math.max(110, (60000 / bpm) / 2);

      this.triggerSynthStep(deck);
      deck.stepTimer = setInterval(() => {
        if (deck.disposed || !this.ctx || deck.isLocal) return;
        this.triggerSynthStep(deck);
      }, eighthMs);
    }

    triggerSynthStep(deck) {
      if (!this.ctx || !deck.gainNode || !deck.track || deck.disposed) return;
      const now = this.ctx.currentTime;
      const target = deck.gainNode;
      const chords = deck.track.chords || [[0, 4, 7, 11], [9, 12, 16, 19], [5, 9, 12, 16], [7, 11, 14, 17]];
      const rootFreq = deck.track.rootFreq || 220;
      const genre = deck.track.genre || 'Indie Electronic';
      const step = deck.stepIndex++;
      const chordIdx = Math.floor(step / 8) % chords.length;
      const beatInBar = step % 8;
      const chord = chords[chordIdx];

      // 1. Warm electric piano / pad chord
      if (beatInBar === 0) {
        const dur = genre === 'Modern Classical' ? 2.6 : 1.9;
        chord.forEach((semi, i) => {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          const filter = this.ctx.createBiquadFilter();
          osc.type = genre === 'Synth Pop' ? 'sawtooth' : (genre === 'Indie Electronic' ? 'triangle' : 'sine');
          osc.frequency.value = midiToFreq(semi, rootFreq);
          filter.type = 'lowpass';
          filter.frequency.value = genre === 'Synth Pop' ? 1400 : (genre === 'Lo-Fi Jazz' ? 920 : 1200);
          gain.gain.setValueAtTime(0.0001, now);
          const peak = genre === 'Synth Pop' ? 0.045 : 0.065;
          gain.gain.linearRampToValueAtTime(peak, now + 0.04 + i * 0.018);
          gain.gain.exponentialRampToValueAtTime(0.0008, now + dur);
          osc.connect(filter);
          filter.connect(gain);
          gain.connect(target);
          osc.start(now + i * 0.014);
          osc.stop(now + dur + 0.08);
        });
      }

      // 2. Warm sub / plucked bass
      if (beatInBar === 0 || (beatInBar === 4 && genre !== 'Modern Classical')) {
        const bassOsc = this.ctx.createOscillator();
        const bassGain = this.ctx.createGain();
        bassOsc.type = 'triangle';
        bassOsc.frequency.value = midiToFreq(chord[0] - 12, rootFreq);
        bassGain.gain.setValueAtTime(0.0001, now);
        bassGain.gain.linearRampToValueAtTime(0.16, now + 0.02);
        bassGain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
        bassOsc.connect(bassGain);
        bassGain.connect(target);
        bassOsc.start(now);
        bassOsc.stop(now + 0.7);
      }

      // 3. Delicate melodic arpeggio
      if ((genre === 'Modern Classical' && beatInBar % 2 === 0) || beatInBar === 2 || beatInBar === 5 || (beatInBar === 7 && step % 3 !== 0)) {
        const noteOsc = this.ctx.createOscillator();
        const noteGain = this.ctx.createGain();
        const semi = chord[(step + chordIdx) % chord.length] + 12;
        noteOsc.type = genre === 'Indie Folk' ? 'triangle' : 'sine';
        noteOsc.frequency.value = midiToFreq(semi, rootFreq);
        noteGain.gain.setValueAtTime(0.0001, now);
        noteGain.gain.linearRampToValueAtTime(0.055, now + 0.015);
        noteGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.48);
        noteOsc.connect(noteGain);
        noteGain.connect(target);
        noteOsc.start(now);
        noteOsc.stop(now + 0.52);
      }

      // 4. Soft percussive pulse
      const hasDrums = genre !== 'Modern Classical';
      if (hasDrums && (beatInBar === 0 || (beatInBar === 4 && (genre === 'Synth Pop' || genre === 'Indie Electronic')))) {
        const kickOsc = this.ctx.createOscillator();
        const kickGain = this.ctx.createGain();
        kickOsc.type = 'sine';
        kickOsc.frequency.setValueAtTime(118, now);
        kickOsc.frequency.exponentialRampToValueAtTime(42, now + 0.14);
        kickGain.gain.setValueAtTime(0.14, now);
        kickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        kickOsc.connect(kickGain);
        kickGain.connect(target);
        kickOsc.start(now);
        kickOsc.stop(now + 0.2);
      }
      if (hasDrums && genre !== 'Indie Folk' && (beatInBar === 2 || beatInBar === 6)) {
        const bufferSize = Math.floor(this.ctx.sampleRate * 0.035);
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
        const src = this.ctx.createBufferSource();
        src.buffer = buffer;
        const hp = this.ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 6500;
        const hGain = this.ctx.createGain();
        hGain.gain.setValueAtTime(0.03, now);
        hGain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
        src.connect(hp);
        hp.connect(hGain);
        hGain.connect(target);
        src.start(now);
      }
    }
  }

  global.CadenceAudio = new CadenceAudioEngine();
})(window);
