/* ==========================================================================
   Cadence Poweramp v3 Mobile Renderer & Interactive Controls
   - Screen 1: Animated Ambient Cover Backdrop + Waveseek + Circular Transport
   - Screen 2: Color-Coded Parametric EQ Cards + Frequency Curve + Glowing Dials
   - Screen 3: Borderless Library Categories with Tinted Circular Icon Badges
   - Interactive Signal-Chain Diagnostic Sheet (Decoder -> DSP -> Output)
   ========================================================================== */
(function (global) {
  'use strict';

  const D = global.CadenceData;
  const A = global.CadenceArt;
  const S = global.CadenceState;

  /* Compact crisp Poweramp-style icons */
  const PA_ICONS = {
    thumbUp: '<path d="M7 11v9H4a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1h3Zm3 9h6.2a2 2 0 0 0 2-1.6l1.1-5.5a2 2 0 0 0-2-2.4H13l.7-3.4a1.5 1.5 0 0 0-2.7-1.1L7 11" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" fill="none"/>',
    thumbDown: '<path d="M17 13V4h3a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1h-3Zm-3-9H7.8a2 2 0 0 0-2 1.6l-1.1 5.5a2 2 0 0 0 2 2.4H11l-.7 3.4a1.5 1.5 0 0 0 2.7 1.1L17 13" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" fill="none"/>',
    more: '<circle cx="12" cy="5.5" r="1.5" fill="currentColor"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><circle cx="12" cy="18.5" r="1.5" fill="currentColor"/>',
    viz: '<path d="M4 14v-4M8 17V7M12 20V4M16 17V7M20 14v-4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    stream: '<circle cx="12" cy="12" r="2.2" fill="currentColor"/><path d="M8.5 15.5a5 5 0 0 1 0-7M15.5 8.5a5 5 0 0 1 0 7M5.5 18.5a9 9 0 0 1 0-13M18.5 5.5a9 9 0 0 1 0 13" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" fill="none"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15" rx="2.5" stroke="currentColor" stroke-width="1.7" fill="none"/><path d="M8 3.5v3M16 3.5v3M3.5 9.5h17" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
    hierarchy: '<path d="M4 6h5l2 2h9v10a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18V6Z" stroke="currentColor" stroke-width="1.7" fill="none"/><path d="M9 12h6M9 15h4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>'
  };

  function pIcon(name, size) {
    const s = size || 18;
    const body = PA_ICONS[name];
    if (!body) return A.icon(name, s);
    return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;
  }

  function isMobileLayout() {
    return (
      document.documentElement.getAttribute('data-preview') === 'mobile' ||
      window.innerWidth <= 900
    );
  }

  /* Deterministic 52-bar vertical waveform array for any track */
  function getWaveformBars(trackId, count) {
    const n = count || 52;
    const seed = A.hashStr(String(trackId || 'cadence'));
    const bars = [];
    for (let i = 0; i < n; i++) {
      const wave = Math.abs(Math.sin(i * 0.24 + (seed % 7)));
      const detail = (((seed >> (i % 18)) + i * 29) % 100) / 100;
      const env = Math.sin((i / (n - 1)) * Math.PI) * 0.45 + 0.55;
      const h = Math.max(14, Math.min(96, Math.round((wave * 0.52 + detail * 0.48) * env * 100)));
      bars.push(h);
    }
    return bars;
  }

  /* Glowing SVG Rotary Knob */
  function knobSvg(pct, arcColor, large) {
    const size = large ? 78 : 58;
    const r = (size / 2) - 6;
    const c = size / 2;
    const startDeg = 135;
    const sweepDeg = 270;
    const norm = Math.max(0, Math.min(1, pct));
    const endDeg = startDeg + sweepDeg * norm;
    const rotDeg = -135 + 270 * norm;

    function pt(deg) {
      const rad = (deg * Math.PI) / 180;
      return `${(c + r * Math.cos(rad)).toFixed(2)},${(c + r * Math.sin(rad)).toFixed(2)}`;
    }
    const trackPath = `M ${pt(startDeg)} A ${r} ${r} 0 1 1 ${pt(startDeg + sweepDeg)}`;
    const largeArc = sweepDeg * norm > 180 ? 1 : 0;
    const activePath = norm > 0.01 ? `M ${pt(startDeg)} A ${r} ${r} 0 ${largeArc} 1 ${pt(endDeg)}` : '';

    return `
      <div class="pa-knob-ring ${large ? 'is-lg' : ''}">
        <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true">
          <path d="${trackPath}" stroke="rgba(255,255,255,0.14)" stroke-width="4" fill="none" stroke-linecap="round"/>
          ${activePath ? `<path d="${activePath}" stroke="${arcColor}" stroke-width="4" fill="none" stroke-linecap="round"/>` : ''}
        </svg>
        <div class="pa-knob-cap" style="transform:rotate(${rotDeg.toFixed(1)}deg);">
          <span class="pa-knob-dot"></span>
        </div>
      </div>
    `;
  }

  /* Compute combined SVG EQ frequency curve preview */
  function renderEqCurveSvg() {
    const st = S.state;
    const w = 360;
    const h = 50;
    const mid = h / 2;
    const pts = [];
    const bars = [];
    const count = 34;

    for (let i = 0; i < count; i++) {
      const x = (i / (count - 1)) * w;
      const t = i / (count - 1);
      // Approximate Bass + Low Red Band + High Green Band + Treble shelves
      const bassLift = Math.exp(-Math.pow((t - 0.12) / 0.18, 2)) * ((st.bassPct - 50) / 50) * 14;
      const redBand = st.paramBands[0]
        ? Math.exp(-Math.pow((t - 0.22) / (0.14 / Math.max(0.5, st.paramBands[0].q)), 2)) * st.paramBands[0].gain * 1.4
        : 0;
      const greenBand = st.paramBands[1]
        ? Math.exp(-Math.pow((t - 0.72) / (0.15 / Math.max(0.5, st.paramBands[1].q)), 2)) * st.paramBands[1].gain * 1.4
        : 0;
      const trebleLift = Math.exp(-Math.pow((t - 0.90) / 0.18, 2)) * ((st.treblePct - 50) / 50) * 14;
      const eqSum = bassLift + redBand + greenBand + trebleLift + (st.preampDb || 0) * 0.6;
      const y = Math.max(5, Math.min(h - 5, mid - eqSum));
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);

      const barH = Math.max(4, Math.min(28, Math.round(Math.abs(eqSum) * 1.15 + 7 + (Math.sin(i * 0.7) * 4 + 4))));
      bars.push(`<rect x="${(x - 2).toFixed(1)}" y="${(mid - barH / 2).toFixed(1)}" width="4" height="${barH}" rx="2" fill="rgba(255,255,255,${(0.28 + (barH / 55)).toFixed(2)})"/>`);
    }

    return `
      <svg width="100%" height="100%" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">
        ${bars.join('')}
        <polyline points="${pts.join(' ')}" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity="0.88"/>
      </svg>
    `;
  }

  /* ======================================================================
     SCREEN 1: Poweramp v3 Now Playing Sheet
     ====================================================================== */
  function renderNowPlaying() {
    const el = document.getElementById('now-playing-sheet');
    if (!el) return;
    const st = S.state;
    const V = global.CadenceViews;
    const track = S.getTrack(st.currentTrackId) || D.TRACKS[0];
    const pal = V.trackPalette(track);
    const rating = st.ratingByTrack[track.id] || 0;
    const bars = getWaveformBars(track.id, 52);
    const progressRatio = st.duration > 0 ? Math.max(0, Math.min(1, st.currentTime / st.duration)) : 0;
    const playedIdx = Math.floor(progressRatio * bars.length);
    const audioPathLabel = `${track.isLocal ? 'LOCAL' : (S.isPremium() ? 'FLAC 24 BIT' : 'AAC 160 KBPS')} • ${global.CadenceAudio.getSampleRateLabel()}${st.isCrossfading ? ' • XFADE' : ''}`;

    const bgMode = st.bgMode || 'ambient';
    const bgLayer = bgMode === 'wallpaper' && st.customWallpaper
      ? `<div style="position:absolute; inset:0; z-index:0; background:url('${st.customWallpaper}') center/cover no-repeat; pointer-events:none;"></div><div class="pa-ambient-scrim"></div>`
      : (bgMode === 'ambient' && st.ambientEnabled
          ? `<div class="pa-ambient-layer ${st.isPlaying ? '' : 'is-paused'}" style="background:${pal.bg};">
              <div class="pa-ambient-blob b1" style="background:${pal.a1};"></div>
              <div class="pa-ambient-blob b2" style="background:${pal.bg};"></div>
              <div class="pa-ambient-blob b3" style="background:${pal.a2 || '#4C1D95'};"></div>
            </div>
            <div class="pa-ambient-scrim"></div>`
          : `<div style="position:absolute; inset:0; z-index:0; background:#000000; pointer-events:none;"></div>`);

    el.innerHTML = `
      <div class="pa-np-shell" data-pa-sheet="1">
        ${bgLayer}

        <div class="pa-np-content">
          <div class="pa-np-topbar">
            <div class="pa-np-topbar-group">
              <button type="button" class="pa-np-icon" data-action="close-np-sheet" aria-label="Collapse to Library">${A.icon('chevronDown', 20)}</button>
              <button type="button" class="pa-np-icon ${st.visualizerMode !== 'off' ? 'is-active' : ''}" data-action="pa-cycle-viz" title="Visualizer: ${st.visualizerMode}" aria-label="Toggle visualizer">${pIcon('viz', 18)}</button>
            </div>
            <div class="pa-np-topbar-group">
              <button type="button" class="pa-np-icon" data-action="open-queue-modal" title="Play Queue (${st.queue.length})" aria-label="Open Play Queue">${A.icon('queue', 18)}</button>
              <button type="button" class="pa-np-icon" data-action="open-sleep" aria-label="Sleep Timer">${A.icon('timer', 18)}</button>
              <button type="button" class="pa-np-icon" data-action="open-devices" aria-label="Output &amp; Devices">${A.icon('device', 18)}</button>
              <button type="button" class="pa-np-icon" data-action="open-share" data-title="${A.esc(track.title)}" data-sub="${A.esc(V.trackArtistLabel(track))}" aria-label="More options">${pIcon('more', 19)}</button>
            </div>
          </div>

          <div class="pa-np-art-wrap" data-pa-gesture="artwork" title="Swipe left/right to skip, swipe down to close">
            ${A.coverSvg(track.id, pal)}
          </div>

          <div class="pa-np-action-strip">
            <div style="display:flex; align-items:center; gap:6px;">
              <button type="button" class="pa-np-icon ${rating === 1 ? 'is-active' : ''}" data-action="pa-rate" data-id="${A.esc(track.id)}" data-val="1" aria-label="Thumbs up">${pIcon('thumbUp', 18)}</button>
              <button type="button" class="pa-np-icon ${rating === -1 ? 'is-active' : ''}" data-action="pa-rate" data-id="${A.esc(track.id)}" data-val="-1" aria-label="Thumbs down">${pIcon('thumbDown', 18)}</button>
            </div>
            <div style="display:flex; align-items:center; gap:6px;">
              <button type="button" class="pa-np-icon ${st.repeat !== 'off' ? 'is-active' : ''}" data-action="cycle-repeat" aria-label="Repeat mode">${A.icon('repeat', 18)}</button>
              <button type="button" class="pa-np-icon ${st.shuffle ? 'is-active' : ''}" data-action="toggle-shuffle" aria-label="Shuffle mode">${A.icon('shuffle', 18)}</button>
            </div>
          </div>

          <div class="pa-np-meta">
            <div class="pa-np-title">${A.esc(track.title)}</div>
            <div class="pa-np-sub">${A.esc(V.trackArtistLabel(track))} – ${A.esc(V.trackAlbumLabel(track))}</div>
          </div>

          <div class="pa-transport-wrap">
            <div class="pa-wave-stage">
              <div class="pa-waveseek" data-pa-waveseek="1" role="slider" aria-label="Waveseek progress" aria-valuemin="0" aria-valuemax="${Math.round(st.duration)}" aria-valuenow="${Math.round(st.currentTime)}">
                ${bars.map((h, idx) => `<span class="pa-ws-bar ${idx <= playedIdx ? 'is-played' : ''}" style="height:${h}%;" data-ws-idx="${idx}"></span>`).join('')}
                <div class="pa-ws-preview" id="pa-ws-preview" hidden>0:00</div>
              </div>

              <div class="pa-transport-row">
                <button type="button" class="pa-skip10-btn" data-action="seek-rel" data-delta="-10" aria-label="Rewind 10 seconds">-10</button>
                <button type="button" class="pa-circle-btn" data-action="pa-prev-anim" aria-label="Previous track">${A.icon('prev', 22)}</button>
                <button type="button" class="pa-circle-btn is-play" data-action="toggle-play" aria-label="${st.isPlaying ? 'Pause' : 'Play'}">${A.icon(st.isPlaying ? 'pause' : 'play', 28)}</button>
                <button type="button" class="pa-circle-btn" data-action="pa-next-anim" aria-label="Next track">${A.icon('next', 22)}</button>
                <button type="button" class="pa-skip10-btn" data-action="seek-rel" data-delta="10" aria-label="Forward 10 seconds">+10</button>
              </div>
            </div>

            <div class="pa-time-row">
              <span data-role="cur-time">${S.formatTime(st.currentTime)}</span>
              <span data-role="dur-time">${S.formatTime(st.duration)}</span>
            </div>

            <button type="button" class="pa-signal-pill" data-action="open-signal-chain" data-longpress="audio-info" title="Tap or long-press for detailed Audio Info">
              <span>${A.esc(audioPathLabel)}</span>
            </button>
          </div>

          <div class="pa-np-bottom-nav">
            <button type="button" class="pa-np-nav-btn" data-action="pa-jump" data-view="library" aria-label="Library">${A.icon('library', 19)}<span>Library</span></button>
            <button type="button" class="pa-np-nav-btn" data-action="pa-jump" data-view="dj" aria-label="Equalizer">${pIcon('viz', 19)}<span>Equalizer</span></button>
            <button type="button" class="pa-np-nav-btn" data-action="pa-jump" data-view="search" aria-label="Search">${A.icon('search', 19)}<span>Search</span></button>
            <button type="button" class="pa-np-nav-btn" data-action="pa-jump" data-view="settings" aria-label="Settings">${A.icon('settings', 19)}<span>Settings</span></button>
          </div>
        </div>
      </div>
    `;
  }

  /* Live lightweight Waveseek update (runs smoothly 5x/sec without full re-render) */
  function updateWaveseekUI() {
    const st = S.state;
    const bars = document.querySelectorAll('.pa-waveseek .pa-ws-bar');
    if (!bars.length) return;
    const ratio = st.duration > 0 ? Math.max(0, Math.min(1, st.currentTime / st.duration)) : 0;
    const playedIdx = Math.floor(ratio * bars.length);
    bars.forEach((b, i) => b.classList.toggle('is-played', i <= playedIdx));
  }

  /* ======================================================================
     SCREEN 2: Poweramp v3 Equalizer & DSP View
     ====================================================================== */
  function renderEqualizer() {
    const st = S.state;
    const isGraphic = st.eqMode === 'graphic';
    const b0 = st.paramBands[0] || { freq: 100, gain: 4.5, q: 1.03 };
    const b1 = st.paramBands[1] || { freq: 3200, gain: 2.0, q: 0.90 };

    const graphicDeck = `
      <div class="pa-geq-deck">
        <div class="pa-geq-col">
          <input type="range" min="-12" max="12" step="0.5" value="${st.preampDb}" data-pa-dsp="preamp" aria-label="Preamp" />
          <span class="pa-geq-lbl">Pre</span>
          <span class="pa-geq-val" id="pa-preamp-val">${st.preampDb > 0 ? '+' : ''}${Number(st.preampDb).toFixed(1)}</span>
        </div>
        ${D.EQ_LABELS.map((lbl, idx) => `
          <div class="pa-geq-col">
            <input type="range" min="-12" max="12" step="0.5" value="${st.eqBands[idx]}" data-eq-band="${idx}" aria-label="${lbl}" />
            <span class="pa-geq-lbl">${lbl.replace(' Hz', '').replace(' kHz', 'K')}</span>
            <span class="pa-geq-val" data-eq-val="${idx}">${st.eqBands[idx] > 0 ? '+' : ''}${Number(st.eqBands[idx]).toFixed(1)}</span>
          </div>
        `).join('')}
      </div>
    `;

    const paramDeck = `
      <div class="pa-eq-deck">
        <div class="pa-eq-preamp-card">
          <span class="pa-eq-val-pill" style="font-size:9px;">PRE</span>
          <input type="range" class="pa-eq-fader" min="-12" max="12" step="0.5" value="${st.preampDb}" data-pa-dsp="preamp" aria-label="Preamp" />
          <span class="pa-eq-val-pill" id="pa-preamp-val">${st.preampDb > 0 ? '+' : ''}${Number(st.preampDb).toFixed(1)}</span>
        </div>
        <div class="pa-eq-band-card is-red">
          <span class="pa-eq-chip">L+R</span>
          <div class="pa-eq-card-body">
            <div class="pa-eq-fader-wrap">
              <input type="range" class="pa-eq-fader" min="-12" max="12" step="0.5" value="${b0.gain}" data-pa-param="0" data-field="gain" aria-label="Band 1 Gain" />
              <div class="pa-eq-val-pill">Gain<br><span id="pa-p0-gain">${b0.gain > 0 ? '+' : ''}${Number(b0.gain).toFixed(1)}</span></div>
            </div>
            <div class="pa-knobs-col">
              <div class="pa-knob-unit" data-pa-knob="p0q" data-min="0.3" data-max="6" data-step="0.05" data-val="${b0.q}">
                ${knobSvg((b0.q - 0.3) / 5.7, '#34D399', false)}
                <span class="pa-knob-caption">Q <span id="pa-p0-q">${Number(b0.q).toFixed(2)}</span></span>
              </div>
              <div class="pa-knob-unit" data-pa-knob="p0f" data-min="30" data-max="1000" data-step="5" data-val="${b0.freq}">
                ${knobSvg((b0.freq - 30) / 970, '#38BDF8', false)}
                <span class="pa-knob-caption">Freq <span id="pa-p0-f">${Math.round(b0.freq)}</span></span>
              </div>
            </div>
          </div>
        </div>
        <div class="pa-eq-band-card is-green">
          <span class="pa-eq-chip">L+R</span>
          <div class="pa-eq-card-body">
            <div class="pa-eq-fader-wrap">
              <input type="range" class="pa-eq-fader" min="-12" max="12" step="0.5" value="${b1.gain}" data-pa-param="1" data-field="gain" aria-label="Band 2 Gain" />
              <div class="pa-eq-val-pill">Gain<br><span id="pa-p1-gain">${b1.gain > 0 ? '+' : ''}${Number(b1.gain).toFixed(1)}</span></div>
            </div>
          </div>
          <span class="pa-eq-chip" style="font-size:9.5px;">${Math.round(b1.freq)} Hz</span>
        </div>
      </div>
    `;

    return `
      <div class="pa-eq-screen pa-view-enter">
        <div class="pa-eq-topbar">
          <div style="display:flex; align-items:center; gap:8px;">
            <span style="color:#FFFFFF;">${pIcon('viz', 20)}</span>
            <strong style="font-size:16px; letter-spacing:-0.01em;">Equalizer &amp; DSP</strong>
          </div>
          <div style="display:flex; align-items:center; gap:6px;">
            <button type="button" class="pa-tone-pill ${isGraphic ? 'is-active' : ''}" style="height:28px; padding:0 10px; font-size:11px;" data-action="pa-toggle-eq-mode">${isGraphic ? 'Graphic' : 'Param'}</button>
            <button type="button" class="pa-np-icon" data-action="pa-reset-dsp" title="Reset Flat" aria-label="Reset DSP">${A.icon('repeat', 17)}</button>
            <button type="button" class="pa-np-icon" data-action="open-signal-chain" title="Audio Path" aria-label="Signal Chain">${A.icon('device', 17)}</button>
          </div>
        </div>

        ${isGraphic ? graphicDeck : paramDeck}

        <div class="pa-curve-strip" id="pa-curve-strip">
          ${renderEqCurveSvg()}
        </div>

        <div class="pa-dsp-status-line" data-longpress="audio-info" data-action="open-signal-chain" style="cursor:pointer;" title="Tap or long-press for detailed Audio Info">
          DVC &nbsp;•&nbsp; EQ &nbsp;•&nbsp; ${isGraphic ? '6-BAND' : 'PARAM'} &nbsp;•&nbsp; TONE &nbsp;•&nbsp; ${st.limiterEnabled ? 'LMT ON' : 'LMT OFF'} &nbsp;•&nbsp; XFADE ${st.manualCrossfade ? `${Number(st.manualCrossfadeDuration).toFixed(1)}S` : 'OFF'}
        </div>

        <div class="pa-preset-pill-bar">
          <button type="button" class="pa-tone-pill is-active" style="padding:0 16px;" data-action="pa-toggle-eq-mode">Equ</button>
          <select class="pa-preset-pill-btn" style="border:none; text-align:center;" data-setting="eqPreset" aria-label="EQ Preset">
            ${Object.keys(D.EQ_PRESETS).map((name) => `<option value="${A.esc(name)}" ${st.eqPreset === name ? 'selected' : ''}>Preset: ${A.esc(name)}</option>`).join('')}
          </select>
        </div>

        <div class="pa-tone-section">
          <div class="pa-tone-pills">
            <button type="button" class="pa-tone-pill is-active" data-action="navigate" data-view="settings">Audio</button>
            <button type="button" class="pa-tone-pill is-active" data-action="pa-reset-dsp">Tone</button>
            <button type="button" class="pa-tone-pill ${st.limiterEnabled ? 'is-active' : ''}" data-action="pa-toggle-limiter">Limit</button>
          </div>
          <div class="pa-tone-dial-box">
            <div class="pa-tone-dial-row"><span>Bass</span><span id="pa-bass-pct">${Math.round(st.bassPct)}%</span></div>
            <div class="pa-knob-unit" data-pa-knob="bass" data-min="0" data-max="100" data-step="1" data-val="${st.bassPct}">
              ${knobSvg(st.bassPct / 100, '#38BDF8', true)}
            </div>
          </div>
          <div class="pa-tone-dial-box">
            <div class="pa-tone-dial-row"><span>Treble</span><span id="pa-treble-pct">${Math.round(st.treblePct)}%</span></div>
            <div class="pa-knob-unit" data-pa-knob="treble" data-min="0" data-max="100" data-step="1" data-val="${st.treblePct}">
              ${knobSvg(st.treblePct / 100, '#4ADE80', true)}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  /* ======================================================================
     SCREEN 3: Poweramp v3 Library Category List
     ====================================================================== */
  function renderLibraryHome() {
    const st = S.state;
    const cats = [
      { id: 'songs', label: 'All Songs', icon: 'songs', color: '#3949AB', count: S.allTracks().length },
      { id: 'local', label: 'Folders', icon: 'folder', color: '#2B72C9', count: st.localTracks.length },
      { id: 'hierarchy', label: 'Folders Hierarchy', icon: 'hierarchy', color: '#3F51B5', count: 1 },
      { id: 'albums', label: 'Albums', icon: 'albums', color: '#6E56CF', count: D.ALBUMS.length },
      { id: 'artists', label: 'Artists', icon: 'artists', color: '#4B5587', count: D.ARTISTS.length },
      { id: 'album-artists', label: 'Album Artists', icon: 'artists', color: '#3B6F99', count: D.ARTISTS.length },
      { id: 'genres', label: 'Genres', icon: 'browse', color: '#9D3C72', count: D.GENRES.length },
      { id: 'years', label: 'Years', icon: 'calendar', color: '#5E4B8B', count: 3 },
      { id: 'composers', label: 'Composers', icon: 'artists', color: '#388E56', count: D.ARTISTS.length },
      { id: 'playlists', label: 'Playlists', icon: 'playlist', color: '#C25B4B', count: S.allPlaylists().length },
      { id: 'streams', label: 'Streams', icon: 'stream', color: '#2E8B63', count: D.PODCASTS.length },
      { id: 'queue', label: 'Queue', icon: 'queue', color: '#9E8D38', count: st.queue.length },
      { id: 'bookmarks', label: 'Bookmarks', icon: 'heart', color: '#2F65B9', count: st.downloadedTrackIds.length },
      { id: 'most-played', label: 'Most Played', icon: 'stats', color: '#7D63A8', count: Object.keys(st.playCountsByTrack || {}).length },
      { id: 'top-rated', label: 'Top Rated', icon: 'thumbUp', color: '#4B5563', count: Object.values(st.ratingByTrack || {}).filter((v) => v === 1).length },
      { id: 'low-rated', label: 'Low Rated', icon: 'thumbDown', color: '#4B5563', count: Object.values(st.ratingByTrack || {}).filter((v) => v === -1).length },
      { id: 'recent-played', label: 'Recently Played', icon: 'timer', color: '#397845', count: st.history.length },
      { id: 'recent-added', label: 'Recently Added', icon: 'plus', color: '#3D7A5A', count: st.localTracks.length + 6 }
    ];

    return `
      <div class="pa-lib-ambient pa-view-enter">
        <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:10px;">
          <h1 class="pa-lib-title" style="margin:0;">Library</h1>
          <button type="button" class="pa-np-icon" data-action="trigger-import" title="Import local audio" aria-label="Import local audio">${A.icon('upload', 18)}</button>
        </div>
        <div class="pa-lib-list">
          ${cats.map((c) => `
            <button type="button" class="pa-lib-row" data-action="pa-open-lib-cat" data-cat="${c.id}">
              <span class="pa-lib-badge" style="background:${c.color};">${pIcon(c.icon, 16)}</span>
              <span class="pa-lib-label">${c.label}</span>
              <span class="pa-lib-count">${c.count}</span>
            </button>
          `).join('')}
        </div>
      </div>
    `;
  }

  /* Signal-Chain Diagnostic Sheet (Decoder -> DSP -> Resampler -> Output) */
  function openSignalChainModal() {
    const st = S.state;
    const track = S.getTrack(st.currentTrackId) || D.TRACKS[0];
    const sr = global.CadenceAudio.getSampleRateLabel();
    S.openModal('signal-chain', { track, sr });
  }

  /* Wire Waveseek drag scrubbing + Artwork horizontal swipe + Rotary knob drag */
  function bindGestures() {
    // Waveseek pointer scrub
    let wsActive = false;
    function scrubFromEvent(ws, clientX) {
      const rect = ws.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      const targetSec = ratio * (S.state.duration || 100);
      const preview = document.getElementById('pa-ws-preview');
      if (preview) {
        preview.hidden = false;
        preview.style.left = `${(ratio * 100).toFixed(1)}%`;
        preview.textContent = S.formatTime(targetSec);
      }
      S.seek(targetSec);
    }

    // Long-press (480ms) on small track/DSP meta info opens detailed Audio Info
    let lpTimer = null;
    document.addEventListener('pointerdown', (e) => {
      const lp = e.target.closest('[data-longpress="audio-info"]');
      if (lp) {
        lpTimer = setTimeout(() => {
          lpTimer = null;
          openSignalChainModal();
        }, 480);
      }
      const ws = e.target.closest('[data-pa-waveseek]');
      if (ws) {
        wsActive = true;
        ws.setPointerCapture(e.pointerId);
        scrubFromEvent(ws, e.clientX);
        return;
      }

      // Rotary knob vertical drag with tactile glow ring
      const knob = e.target.closest('[data-pa-knob]');
      if (knob) {
        e.preventDefault();
        knob.classList.add('is-dragging');
        const id = knob.getAttribute('data-pa-knob');
        const min = Number(knob.getAttribute('data-min'));
        const max = Number(knob.getAttribute('data-max'));
        const startVal = Number(knob.getAttribute('data-val'));
        const startY = e.clientY;

        const onMove = (ev) => {
          const dy = startY - ev.clientY;
          const next = Math.max(min, Math.min(max, startVal + (dy / 140) * (max - min)));
          knob.setAttribute('data-val', String(next));
          if (id === 'bass') S.setBass(Math.round(next));
          else if (id === 'treble') S.setTreble(Math.round(next));
          else if (id === 'p0q') S.setParamBand(0, { q: Number(next.toFixed(2)) });
          else if (id === 'p0f') S.setParamBand(0, { freq: Math.round(next) });
          refreshDspReadouts();
        };
        const onUp = () => {
          knob.classList.remove('is-dragging');
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
        };
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
        return;
      }

      // Artwork horizontal swipe-to-skip with slide animation & swipe-down to close
      const art = e.target.closest('[data-pa-gesture="artwork"]');
      if (art) {
        const startX = e.clientX;
        const startY = e.clientY;
        const onUp = (ev) => {
          window.removeEventListener('pointerup', onUp);
          const dx = ev.clientX - startX;
          const dy = ev.clientY - startY;
          if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) {
            animateSkip(dx < 0 ? 'next' : 'prev');
          } else if (dy > 70 && Math.abs(dy) > Math.abs(dx)) {
            S.state.npSheetOpen = false;
            global.CadenceChrome.renderNowPlayingSheet();
          }
        };
        window.addEventListener('pointerup', onUp);
      }
    });

    document.addEventListener('pointermove', (e) => {
      if (!wsActive) return;
      const ws = document.querySelector('[data-pa-waveseek]');
      if (ws) scrubFromEvent(ws, e.clientX);
    });

    document.addEventListener('pointerup', () => {
      if (lpTimer) {
        clearTimeout(lpTimer);
        lpTimer = null;
      }
      if (wsActive) {
        wsActive = false;
        const preview = document.getElementById('pa-ws-preview');
        if (preview) preview.hidden = true;
      }
    });

    // Equalizer vertical faders
    document.addEventListener('input', (e) => {
      const t = e.target;
      if (t.getAttribute('data-pa-dsp') === 'preamp') {
        S.setPreamp(Number(t.value));
        refreshDspReadouts();
        return;
      }
      if (t.hasAttribute('data-pa-param')) {
        const idx = Number(t.getAttribute('data-pa-param'));
        const field = t.getAttribute('data-field');
        const patch = {};
        patch[field] = Number(t.value);
        S.setParamBand(idx, patch);
        refreshDspReadouts();
      }
    });
  }

  function refreshDspReadouts() {
    const st = S.state;
    const pre = document.getElementById('pa-preamp-val');
    if (pre) pre.textContent = `${st.preampDb > 0 ? '+' : ''}${Number(st.preampDb).toFixed(1)}`;
    const bPct = document.getElementById('pa-bass-pct');
    if (bPct) bPct.textContent = `${Math.round(st.bassPct)}%`;
    const tPct = document.getElementById('pa-treble-pct');
    if (tPct) tPct.textContent = `${Math.round(st.treblePct)}%`;
    const p0g = document.getElementById('pa-p0-gain');
    if (p0g) p0g.textContent = `${st.paramBands[0].gain > 0 ? '+' : ''}${Number(st.paramBands[0].gain).toFixed(1)}`;
    const p1g = document.getElementById('pa-p1-gain');
    if (p1g) p1g.textContent = `${st.paramBands[1].gain > 0 ? '+' : ''}${Number(st.paramBands[1].gain).toFixed(1)}`;
    const p0q = document.getElementById('pa-p0-q');
    if (p0q) p0q.textContent = Number(st.paramBands[0].q).toFixed(2);
    const p0f = document.getElementById('pa-p0-f');
    if (p0f) p0f.textContent = Math.round(st.paramBands[0].freq);
    const curve = document.getElementById('pa-curve-strip');
    if (curve) curve.innerHTML = renderEqCurveSvg();

    // Update knob SVG arcs inline cleanly
    document.querySelectorAll('[data-pa-knob]').forEach((el) => {
      const id = el.getAttribute('data-pa-knob');
      if (id === 'bass') {
        el.innerHTML = knobSvg(st.bassPct / 100, '#F97316', true);
      } else if (id === 'treble') {
        el.innerHTML = knobSvg(st.treblePct / 100, '#4ADE80', true);
      }
    });
  }

  /* Smooth Poweramp horizontal slide + crossfade track skip animation */
  function animateSkip(dir) {
    const art = document.querySelector('.pa-np-art-wrap');
    const meta = document.querySelector('.pa-np-meta');
    const outClass = dir === 'next' ? 'pa-skip-next-out' : 'pa-skip-prev-out';
    const inClass = dir === 'next' ? 'pa-skip-next-in' : 'pa-skip-prev-in';
    if (art) art.classList.add(outClass);
    if (meta) meta.classList.add(outClass);
    setTimeout(() => {
      if (dir === 'next') S.nextTrack(false);
      else S.prevTrack();
      requestAnimationFrame(() => {
        const newArt = document.querySelector('.pa-np-art-wrap');
        const newMeta = document.querySelector('.pa-np-meta');
        if (newArt) newArt.classList.add(inClass);
        if (newMeta) newMeta.classList.add(inClass);
      });
    }, 130);
  }

  bindGestures();

  global.CadencePoweramp = {
    isMobileLayout,
    pIcon,
    renderNowPlaying,
    renderEqualizer,
    renderLibraryHome,
    updateWaveseekUI,
    openSignalChainModal,
    refreshDspReadouts,
    animateSkip
  };
})(window);
