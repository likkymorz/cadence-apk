/* ==========================================================================
   Cadence Reactive State Store with localStorage Persistence
   ========================================================================== */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'cadence_music_state_v1';
  const D = global.CadenceData;
  const audio = global.CadenceAudio;

  function loadPersisted() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (_) {
      return {};
    }
  }

  const saved = loadPersisted();

  const DEFAULT_USER_PLAYLISTS = [
    {
      id: 'upl-favs',
      name: 'Weekend Roadtrip',
      description: 'Windows down, solid beats, zero skips.',
      owner: 'You',
      editorial: false,
      collaborative: true,
      collaborators: ['You', 'Maya'],
      trackIds: ['trk-13', 'trk-01', 'trk-05', 'trk-14', 'trk-07'],
      palette: { bg: '#1D4ED8', a1: '#F59E0B', a2: '#FFFFFF', style: 2 }
    },
    {
      id: 'upl-coding',
      name: 'Late Night Focus',
      description: 'Clean ambient electronics & lo-fi piano for deep work.',
      owner: 'You',
      editorial: false,
      collaborative: false,
      collaborators: ['You'],
      trackIds: ['trk-16', 'trk-10', 'trk-11', 'trk-17', 'trk-03'],
      palette: { bg: '#18181B', a1: '#FA243C', a2: '#E4E4E7', style: 5 }
    }
  ];

  const state = {
    // UI & Theme
    theme: saved.theme || 'light',
    previewMode: saved.previewMode || 'auto', // 'auto' | 'desktop' | 'mobile'
    startAtLibrary: Boolean(saved.startAtLibrary),
    view: saved.startAtLibrary ? 'library' : 'home',
    viewParam: null,
    // Look & Feel Customization (persisted)
    bgMode: saved.bgMode || 'ambient', // 'solid-black' | 'ambient' | 'wallpaper'
    customWallpaper: saved.customWallpaper || '',
    fontFamily: saved.fontFamily || 'system', // 'system' | 'geometric' | 'serif' | 'mono' | 'rounded'
    notificationStyle: saved.notificationStyle || 'auto', // 'auto' | 'colorised' | 'custom-cover'
    appIcon: saved.appIcon || 'crimson', // 'crimson' | 'vinyl' | 'cobalt' | 'emerald'
    animSpeed: saved.animSpeed != null ? saved.animSpeed : 1.0,
    uiScale: saved.uiScale != null ? saved.uiScale : 1.0,
    keepScreenOn: Boolean(saved.keepScreenOn),
    // Settings UI state
    settingsSearch: '',
    settingsSection: 'look', // look | audio | viz | bg | art | library | headset | lock | misc | about
    // Fades, Gapless, ReplayGain, Audio Focus
    gapless: saved.gapless !== false,
    playFadeMs: saved.playFadeMs != null ? saved.playFadeMs : 220,
    pauseFadeMs: saved.pauseFadeMs != null ? saved.pauseFadeMs : 280,
    stopFadeMs: saved.stopFadeMs != null ? saved.stopFadeMs : 400,
    seekFadeMs: saved.seekFadeMs != null ? saved.seekFadeMs : 120,
    replayGainEnabled: saved.replayGainEnabled !== false,
    replayGainSource: saved.replayGainSource || 'track', // 'track' | 'album'
    replayGainPreampDb: saved.replayGainPreampDb != null ? saved.replayGainPreampDb : 0,
    resumeAfterCall: saved.resumeAfterCall !== false,
    resumeOnStart: Boolean(saved.resumeOnStart),
    resumeOnReopen: Boolean(saved.resumeOnReopen),
    duckVolume: saved.duckVolume !== false,
    pauseOnFocusLoss: saved.pauseOnFocusLoss !== false,
    libraryTab: 'songs', // songs | albums | artists | playlists | downloaded | local
    librarySort: 'title', // title | artist | duration
    libraryQuery: '',
    searchQuery: '',
    searchFilter: 'all', // all | songs | artists | albums | playlists | podcasts
    recentSearches: saved.recentSearches || ['Velvet Hour', 'Soren Halvorsen', 'Deep Focus', 'Lo-Fi Jazz'],
    rightPanel: 'none', // none | lyrics | queue | friends
    karaokeMode: Boolean(saved.karaokeMode),
    npSheetOpen: false,
    npSheetTab: 'player', // player | lyrics | queue
    lyricsTheaterOpen: false,
    cmdPaletteOpen: false,
    modal: null, // { type, payload }

    // Account & Premium Settings
    plan: saved.plan || 'premium', // 'premium' | 'free'
    skipsRemaining: 6,
    audioQuality: saved.audioQuality || 'lossless',
    crossfade: saved.crossfade != null ? saved.crossfade : 4,
    manualCrossfade: saved.manualCrossfade !== false,
    manualCrossfadeDuration: saved.manualCrossfadeDuration != null ? saved.manualCrossfadeDuration : 2.0,
    isCrossfading: false,
    eqPreset: saved.eqPreset || 'Flat',
    eqBands: saved.eqBands || [0, 0, 0, 0, 0, 0],
    // Poweramp v3 DSP & UI state
    preampDb: saved.preampDb != null ? saved.preampDb : 0,
    bassPct: saved.bassPct != null ? saved.bassPct : 64,
    treblePct: saved.treblePct != null ? saved.treblePct : 48,
    limiterEnabled: saved.limiterEnabled !== false,
    paramBands: saved.paramBands || [
      { freq: 100, gain: 4.5, q: 1.03, color: 'red' },
      { freq: 3200, gain: 2.0, q: 0.90, color: 'green' }
    ],
    ratingByTrack: saved.ratingByTrack || {}, // 1 (like) | -1 (dislike) | 0
    ambientEnabled: saved.ambientEnabled !== false,
    visualizerMode: saved.visualizerMode || 'fade', // off | fade | full
    eqMode: saved.eqMode || 'param', // param | graphic
    libraryDensity: saved.libraryDensity || 'list', // grid | medium | compact | list
    libraryCategory: null, // null = Poweramp top category list | string category id
    normalizeVolume: saved.normalizeVolume !== false,
    monoAudio: Boolean(saved.monoAudio),
    offlineMode: Boolean(saved.offlineMode),
    activeDeviceId: saved.activeDeviceId || 'dev-pc',

    // Playback State
    currentTrackId: saved.currentTrackId || 'trk-01',
    isPlaying: false,
    currentTime: 0,
    duration: 214,
    volume: saved.volume != null ? saved.volume : 0.78,
    muted: false,
    shuffle: Boolean(saved.shuffle),
    smartShuffle: Boolean(saved.smartShuffle),
    repeat: saved.repeat || 'off', // off | all | one
    playbackRate: saved.playbackRate || 1.0,
    sleepTimerMinutes: 0,
    sleepTimerEndsAt: null,
    sleepAtTrackEnd: false,

    // Queue & History
    queue: saved.queue && saved.queue.length ? saved.queue : ['trk-01', 'trk-04', 'trk-13', 'trk-10', 'trk-02', 'trk-16', 'trk-05', 'trk-07'],
    history: saved.history || ['trk-04', 'trk-13', 'trk-10'],

    // Library & Social
    likedTrackIds: saved.likedTrackIds || ['trk-01', 'trk-04', 'trk-13', 'trk-16'],
    downloadedTrackIds: saved.downloadedTrackIds || ['trk-01', 'trk-04', 'trk-10', 'trk-16'],
    followedArtistIds: saved.followedArtistIds || ['art-soren', 'art-mila', 'art-clara'],
    rsvpConcertIds: saved.rsvpConcertIds || ['con-1'],
    userPlaylists: saved.userPlaylists || DEFAULT_USER_PLAYLISTS,
    localTracks: [], // runtime ObjectURLs (user-imported files)

    // AI DJ & Jam
    djActive: false,
    djSegmentIndex: 0,
    jamSession: null, // { code, host, participants }

    // Listening Stats
    minutesListened: saved.minutesListened || 1842,
    playCountsByTrack: saved.playCountsByTrack || {
      'trk-01': 28, 'trk-04': 41, 'trk-13': 34, 'trk-10': 22, 'trk-16': 19, 'trk-05': 15
    }
  };

  let sleepInterval = null;
  const listeners = new Set();

  function persist() {
    try {
      const payload = {
        theme: state.theme,
        previewMode: state.previewMode,
        startAtLibrary: state.startAtLibrary,
        bgMode: state.bgMode,
        customWallpaper: state.customWallpaper,
        fontFamily: state.fontFamily,
        notificationStyle: state.notificationStyle,
        appIcon: state.appIcon,
        animSpeed: state.animSpeed,
        uiScale: state.uiScale,
        keepScreenOn: state.keepScreenOn,
        gapless: state.gapless,
        playFadeMs: state.playFadeMs,
        pauseFadeMs: state.pauseFadeMs,
        stopFadeMs: state.stopFadeMs,
        seekFadeMs: state.seekFadeMs,
        replayGainEnabled: state.replayGainEnabled,
        replayGainSource: state.replayGainSource,
        replayGainPreampDb: state.replayGainPreampDb,
        resumeAfterCall: state.resumeAfterCall,
        resumeOnStart: state.resumeOnStart,
        resumeOnReopen: state.resumeOnReopen,
        duckVolume: state.duckVolume,
        pauseOnFocusLoss: state.pauseOnFocusLoss,
        recentSearches: state.recentSearches,
        karaokeMode: state.karaokeMode,
        plan: state.plan,
        audioQuality: state.audioQuality,
        crossfade: state.crossfade,
        manualCrossfade: state.manualCrossfade,
        manualCrossfadeDuration: state.manualCrossfadeDuration,
        eqPreset: state.eqPreset,
        eqBands: state.eqBands,
        preampDb: state.preampDb,
        bassPct: state.bassPct,
        treblePct: state.treblePct,
        limiterEnabled: state.limiterEnabled,
        paramBands: state.paramBands,
        ratingByTrack: state.ratingByTrack,
        ambientEnabled: state.ambientEnabled,
        visualizerMode: state.visualizerMode,
        eqMode: state.eqMode,
        libraryDensity: state.libraryDensity,
        normalizeVolume: state.normalizeVolume,
        monoAudio: state.monoAudio,
        offlineMode: state.offlineMode,
        activeDeviceId: state.activeDeviceId,
        currentTrackId: state.currentTrackId,
        volume: state.volume,
        shuffle: state.shuffle,
        smartShuffle: state.smartShuffle,
        repeat: state.repeat,
        playbackRate: state.playbackRate,
        queue: state.queue,
        history: state.history.slice(0, 40),
        likedTrackIds: state.likedTrackIds,
        downloadedTrackIds: state.downloadedTrackIds,
        followedArtistIds: state.followedArtistIds,
        rsvpConcertIds: state.rsvpConcertIds,
        userPlaylists: state.userPlaylists,
        minutesListened: state.minutesListened,
        playCountsByTrack: state.playCountsByTrack
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (_) {}
  }

  function emit(reason) {
    listeners.forEach((fn) => {
      try { fn(state, reason || 'update'); } catch (e) { console.error(e); }
    });
  }

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  /* Helpers */
  function allTracks() {
    return D.TRACKS.concat(state.localTracks);
  }
  function getTrack(id) {
    return allTracks().find((t) => t.id === id) || null;
  }
  function getArtist(id) {
    return D.ARTISTS.find((a) => a.id === id) || null;
  }
  function getAlbum(id) {
    return D.ALBUMS.find((a) => a.id === id) || null;
  }
  function allPlaylists() {
    return state.userPlaylists.concat(D.CURATED_PLAYLISTS);
  }
  function getPlaylist(id) {
    return allPlaylists().find((p) => p.id === id) || null;
  }
  function getDevice(id) {
    return D.DEVICES.find((d) => d.id === id) || D.DEVICES[0];
  }
  function isPremium() {
    return state.plan === 'premium';
  }
  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${r < 10 ? '0' : ''}${r}`;
  }
  function getQualityBadge() {
    const opt = D.QUALITY_OPTIONS.find((q) => q.id === state.audioQuality) || D.QUALITY_OPTIONS[2];
    if (!isPremium() && opt.premium) return '160 kbps';
    return opt.badge;
  }

  /* Toast Hook (registered by app.js) */
  let toastFn = () => {};
  function setToastHandler(fn) { toastFn = fn; }
  function toast(msg) { toastFn(msg); }

  const FONT_STACKS = {
    system: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Segoe UI", "Helvetica Neue", Arial, sans-serif',
    geometric: '"Inter", "Segoe UI", "Helvetica Neue", Arial, sans-serif',
    serif: 'Georgia, "Times New Roman", "Iowan Old Style", serif',
    mono: 'ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace',
    rounded: '"Nunito", "Segoe UI", "Arial Rounded MT Bold", system-ui, sans-serif'
  };

  const ICON_SVGS = {
    crimson: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="15" fill="#FA243C"/><rect x="16" y="27" width="5" height="14" rx="2.5" fill="#fff"/><rect x="25" y="18" width="5" height="28" rx="2.5" fill="#fff"/><rect x="34" y="22" width="5" height="22" rx="2.5" fill="#fff"/><rect x="43" y="15" width="5" height="34" rx="2.5" fill="#fff"/></svg>',
    vinyl: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="15" fill="#111216"/><circle cx="32" cy="32" r="22" fill="#1F222A" stroke="#FF375F" stroke-width="3"/><circle cx="32" cy="32" r="12" fill="none" stroke="#fff" stroke-width="1.5" opacity=".4"/><circle cx="32" cy="32" r="5" fill="#FF375F"/></svg>',
    cobalt: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="15" fill="#2563EB"/><circle cx="32" cy="32" r="16" fill="none" stroke="#fff" stroke-width="4"/><circle cx="32" cy="32" r="6" fill="#fff"/></svg>',
    emerald: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="15" fill="#059669"/><path d="M14 34h7l5-14 8 24 6-14 4 4h6" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>'
  };

  let wakeLockSentinel = null;

  async function syncWakeLock() {
    if (window.CadenceAndroid && typeof window.CadenceAndroid.setKeepScreenOn === 'function') {
      try { window.CadenceAndroid.setKeepScreenOn(Boolean(state.keepScreenOn)); } catch (_) {}
      return;
    }
    if (!('wakeLock' in navigator)) return;
    try {
      if (state.keepScreenOn && document.visibilityState === 'visible') {
        if (!wakeLockSentinel) {
          wakeLockSentinel = await navigator.wakeLock.request('screen');
          wakeLockSentinel.addEventListener('release', () => { wakeLockSentinel = null; });
        }
      } else if (wakeLockSentinel) {
        await wakeLockSentinel.release();
        wakeLockSentinel = null;
      }
    } catch (_) {}
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && state.keepScreenOn) {
      syncWakeLock();
    }
  });

  function updateMediaSessionMetadata() {
    if (!('mediaSession' in navigator)) return;
    const t = getTrack(state.currentTrackId);
    if (!t) return;
    try {
      const iconUri = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(ICON_SVGS[state.appIcon] || ICON_SVGS.crimson);
      navigator.mediaSession.metadata = new MediaMetadata({
        title: t.title,
        artist: t.artistName || (getArtist(t.artistId) && getArtist(t.artistId).name) || 'Unknown',
        album: t.albumTitle || (getAlbum(t.albumId) && getAlbum(t.albumId).title) || 'Cadence',
        artwork: state.notificationStyle === 'custom-cover' && state.customWallpaper
          ? [{ src: state.customWallpaper, sizes: '512x512', type: 'image/png' }]
          : [{ src: iconUri, sizes: 'any', type: 'image/svg+xml' }]
      });
    } catch (_) {}
  }

  /* Apply Theme, Fonts, Icon, Scale, Animation Speed & Preview Attributes */
  function applyDocumentAttrs() {
    const root = document.documentElement;
    root.setAttribute('data-theme', state.theme);
    root.setAttribute('data-preview', state.previewMode);
    root.setAttribute('data-bg-mode', state.bgMode);
    root.style.setProperty('--font-sans', FONT_STACKS[state.fontFamily] || FONT_STACKS.system);
    root.style.setProperty('--anim-speed', String(state.animSpeed || 1));
    root.style.setProperty('--ui-scale', String(state.uiScale || 1));
    root.style.fontSize = `${Math.round(14 * (state.uiScale || 1) * 10) / 10}px`;

    // Live favicon update
    const fav = document.querySelector('link[rel="icon"]');
    if (fav) {
      fav.href = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(ICON_SVGS[state.appIcon] || ICON_SVGS.crimson);
    }

    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', state.theme === 'dark' ? '#000000' : '#FA243C');
    updateMediaSessionMetadata();
  }

  /* Navigation */
  function navigate(view, param) {
    state.view = view;
    state.viewParam = param || null;
    emit('nav');
    const mc = document.getElementById('main-content');
    if (mc) mc.scrollTop = 0;
  }

  /* Theme & Preview */
  function toggleTheme() {
    state.theme = state.theme === 'light' ? 'dark' : 'light';
    applyDocumentAttrs();
    persist();
    emit('chrome');
    toast(`Switched to ${state.theme === 'light' ? 'Classic Light' : 'Solid Dark'} theme`);
  }

  function setPreviewMode(mode) {
    state.previewMode = mode;
    applyDocumentAttrs();
    persist();
    emit('chrome');
  }

  /* Playback Actions */
  function playTrack(trackId, newQueue, opts) {
    const track = getTrack(trackId);
    if (!track) return;

    if (state.offlineMode && !track.isLocal && !state.downloadedTrackIds.includes(track.id)) {
      toast('Offline Mode is on — play a downloaded or local track.');
      return;
    }

    if (Array.isArray(newQueue) && newQueue.length) {
      state.queue = newQueue.slice();
    } else if (!state.queue.includes(track.id)) {
      state.queue.unshift(track.id);
    }

    if (state.smartShuffle && isPremium()) {
      ensureSmartShuffleTracks();
    }

    const switching = state.currentTrackId !== track.id;
    const isAutoFade = Boolean(opts && opts.fromAutoFade);
    const fadeDuration = isAutoFade
      ? Number(opts.fadeDuration || state.crossfade || 0)
      : (state.manualCrossfade && state.isPlaying && switching ? Number(state.manualCrossfadeDuration || 0) : 0);

    state.currentTrackId = track.id;
    if (switching || !audio.track || audio.track.id !== track.id) {
      audio.loadTrack(track, true, { duration: fadeDuration, isManual: !isAutoFade });
      state.duration = track.duration || audio.duration;
      state.currentTime = 0;
      state.history = [track.id].concat(state.history.filter((id) => id !== track.id)).slice(0, 40);
      state.playCountsByTrack[track.id] = (state.playCountsByTrack[track.id] || 0) + 1;
      state.minutesListened += Math.max(1, Math.round((track.duration || 180) / 60));
    } else {
      audio.play();
    }
    state.isPlaying = true;
    persist();
    emit('playback');
  }

  function togglePlay() {
    const track = getTrack(state.currentTrackId);
    if (!track) return;
    if (state.isPlaying) {
      audio.pause();
      state.isPlaying = false;
    } else {
      if (!audio.track || audio.track.id !== track.id) {
        audio.loadTrack(track, true);
      } else {
        audio.play();
      }
      state.isPlaying = true;
    }
    emit('playback');
  }

  function nextTrack(fromEnded, opts) {
    if (state.sleepAtTrackEnd && fromEnded) {
      state.sleepAtTrackEnd = false;
      audio.pause();
      state.isPlaying = false;
      toast('Sleep timer paused playback at end of track.');
      emit('playback');
      return;
    }

    if (!fromEnded && !isPremium()) {
      if (state.skipsRemaining <= 0) {
        openModal('premium', { reason: 'You reached your 6 hourly skips on the Free plan. Switch to Premium for unlimited skips.' });
        return;
      }
      state.skipsRemaining -= 1;
    }

    const list = state.offlineMode
      ? state.queue.filter((id) => state.downloadedTrackIds.includes(id) || (getTrack(id) && getTrack(id).isLocal))
      : state.queue;
    if (!list.length) return;

    if (fromEnded && state.repeat === 'one') {
      audio.seek(0);
      audio.play();
      state.isPlaying = true;
      emit('playback');
      return;
    }

    const idx = list.indexOf(state.currentTrackId);
    let nextId;
    if (state.shuffle && list.length > 1) {
      const candidates = list.filter((id) => id !== state.currentTrackId);
      nextId = candidates[Math.floor(Math.random() * candidates.length)];
    } else if (idx >= 0 && idx < list.length - 1) {
      nextId = list[idx + 1];
    } else if (state.repeat === 'all' || !fromEnded) {
      nextId = list[0];
    } else {
      state.isPlaying = false;
      audio.pause();
      emit('playback');
      return;
    }

    playTrack(nextId, null, opts);
  }

  function prevTrack() {
    if (state.currentTime > 4) {
      seek(0);
      return;
    }
    const idx = state.queue.indexOf(state.currentTrackId);
    if (idx > 0) {
      playTrack(state.queue[idx - 1]);
    } else if (state.queue.length) {
      playTrack(state.queue[state.queue.length - 1]);
    }
  }

  function seek(sec) {
    audio.seek(sec);
    state.currentTime = audio.currentTime;
    emit('time');
  }

  function setVolume(vol) {
    state.volume = Math.max(0, Math.min(1, Number(vol)));
    if (state.volume > 0 && state.muted) state.muted = false;
    audio.setMuted(state.muted);
    audio.setVolume(state.volume);
    persist();
    emit('volume');
  }

  function toggleMute() {
    state.muted = !state.muted;
    audio.setMuted(state.muted);
    emit('volume');
  }

  function toggleShuffle() {
    state.shuffle = !state.shuffle;
    if (!state.shuffle) state.smartShuffle = false;
    persist();
    emit('playback');
    toast(state.shuffle ? 'Shuffle enabled' : 'Shuffle off');
  }

  function toggleSmartShuffle() {
    if (!isPremium()) {
      openModal('premium', { reason: 'Smart Shuffle recommends fresh tracks into your queue and is included with Premium.' });
      return;
    }
    state.smartShuffle = !state.smartShuffle;
    if (state.smartShuffle) {
      state.shuffle = true;
      ensureSmartShuffleTracks();
      toast('Smart Shuffle on — AI picks woven into your queue');
    } else {
      toast('Smart Shuffle off');
    }
    persist();
    emit('playback');
  }

  function ensureSmartShuffleTracks() {
    const missing = D.TRACKS.map((t) => t.id).filter((id) => !state.queue.includes(id));
    if (missing.length) {
      state.queue = state.queue.concat(missing.slice(0, 3));
    }
  }

  function cycleRepeat() {
    const order = ['off', 'all', 'one'];
    state.repeat = order[(order.indexOf(state.repeat) + 1) % order.length];
    persist();
    emit('playback');
    toast(state.repeat === 'off' ? 'Repeat off' : (state.repeat === 'all' ? 'Repeat all' : 'Repeat one'));
  }

  function setPlaybackRate(rate) {
    state.playbackRate = Number(rate) || 1.0;
    audio.setPlaybackRate(state.playbackRate);
    persist();
    emit('playback');
  }

  /* Queue Editing */
  function addToQueue(trackId, playNext) {
    const track = getTrack(trackId);
    if (!track) return;
    if (playNext) {
      const idx = state.queue.indexOf(state.currentTrackId);
      const next = state.queue.filter((id) => id !== trackId);
      const insertAt = Math.max(0, next.indexOf(state.currentTrackId) + 1);
      next.splice(idx >= 0 ? insertAt : 0, 0, trackId);
      state.queue = next;
      toast(`Playing “${track.title}” next`);
    } else {
      if (!state.queue.includes(trackId)) state.queue.push(trackId);
      toast(`Added “${track.title}” to queue`);
    }
    persist();
    emit('queue');
  }

  function moveQueueItem(index, dir) {
    const target = index + dir;
    if (target < 0 || target >= state.queue.length) return;
    const arr = state.queue.slice();
    const tmp = arr[index];
    arr[index] = arr[target];
    arr[target] = tmp;
    state.queue = arr;
    persist();
    emit('queue');
  }

  function removeQueueItem(index) {
    if (index < 0 || index >= state.queue.length) return;
    state.queue.splice(index, 1);
    persist();
    emit('queue');
  }

  function clearQueue() {
    state.queue = state.currentTrackId ? [state.currentTrackId] : [];
    persist();
    emit('queue');
    toast('Queue cleared');
  }

  /* Library Actions */
  function toggleLike(trackId) {
    const idx = state.likedTrackIds.indexOf(trackId);
    const t = getTrack(trackId);
    if (idx >= 0) {
      state.likedTrackIds.splice(idx, 1);
      if (t) toast(`Removed “${t.title}” from Liked Songs`);
    } else {
      state.likedTrackIds.unshift(trackId);
      if (t) toast(`Added “${t.title}” to Liked Songs`);
    }
    persist();
    emit('library');
  }

  function toggleDownload(trackId) {
    if (!isPremium()) {
      openModal('premium', { reason: 'Offline downloads are a Premium feature. Enable Premium to download songs and albums.' });
      return;
    }
    const idx = state.downloadedTrackIds.indexOf(trackId);
    const t = getTrack(trackId);
    if (idx >= 0) {
      state.downloadedTrackIds.splice(idx, 1);
      if (t) toast(`Removed offline download for “${t.title}”`);
    } else {
      state.downloadedTrackIds.push(trackId);
      if (t) toast(`Downloaded “${t.title}” for offline playback`);
    }
    persist();
    emit('library');
  }

  function downloadList(trackIds, label) {
    if (!isPremium()) {
      openModal('premium', { reason: 'Offline playlist & album downloads require Premium.' });
      return;
    }
    let added = 0;
    trackIds.forEach((id) => {
      if (!state.downloadedTrackIds.includes(id)) {
        state.downloadedTrackIds.push(id);
        added++;
      }
    });
    persist();
    emit('library');
    toast(added ? `Downloaded ${added} track${added > 1 ? 's' : ''} from ${label}` : `${label} is already downloaded`);
  }

  function toggleFollowArtist(artistId) {
    const idx = state.followedArtistIds.indexOf(artistId);
    const a = getArtist(artistId);
    if (idx >= 0) {
      state.followedArtistIds.splice(idx, 1);
      if (a) toast(`Unfollowed ${a.name}`);
    } else {
      state.followedArtistIds.push(artistId);
      if (a) toast(`Following ${a.name}`);
    }
    persist();
    emit('library');
  }

  function toggleRsvpConcert(concertId) {
    const idx = state.rsvpConcertIds.indexOf(concertId);
    if (idx >= 0) {
      state.rsvpConcertIds.splice(idx, 1);
      toast('Removed from interested events');
    } else {
      state.rsvpConcertIds.push(concertId);
      toast('Marked as Interested — we’ll remind you before doors open');
    }
    persist();
    emit('library');
  }

  /* Playlist CRUD */
  function createPlaylist(name, description, collaborative) {
    const palettes = [
      { bg: '#FA243C', a1: '#18181B', a2: '#FFFFFF', style: 0 },
      { bg: '#1E3A8A', a1: '#38BDF8', a2: '#F8FAFC', style: 1 },
      { bg: '#166534', a1: '#FBBF24', a2: '#ECFDF5', style: 2 },
      { bg: '#581C87', a1: '#F472B6', a2: '#FAF5FF', style: 3 },
      { bg: '#18181B', a1: '#F97316', a2: '#F4F4F5', style: 5 }
    ];
    const id = 'upl-' + Date.now();
    const pl = {
      id,
      name: (name || 'New Playlist').trim(),
      description: (description || 'Custom playlist created in Cadence.').trim(),
      owner: 'You',
      editorial: false,
      collaborative: Boolean(collaborative),
      collaborators: collaborative ? ['You', 'Invite Link Active'] : ['You'],
      trackIds: [],
      palette: palettes[state.userPlaylists.length % palettes.length]
    };
    state.userPlaylists.unshift(pl);
    persist();
    emit('library');
    toast(`Created playlist “${pl.name}”`);
    return pl;
  }

  function updatePlaylist(id, patch) {
    const pl = state.userPlaylists.find((p) => p.id === id);
    if (!pl) return;
    if (patch.name != null) pl.name = patch.name.trim() || pl.name;
    if (patch.description != null) pl.description = patch.description.trim();
    if (patch.collaborative != null) {
      pl.collaborative = Boolean(patch.collaborative);
      pl.collaborators = pl.collaborative ? ['You', 'Maya', 'Link Active'] : ['You'];
    }
    persist();
    emit('library');
    toast('Playlist updated');
  }

  function deletePlaylist(id) {
    const idx = state.userPlaylists.findIndex((p) => p.id === id);
    if (idx < 0) return;
    const removed = state.userPlaylists.splice(idx, 1)[0];
    persist();
    if (state.view === 'playlist' && state.viewParam === id) {
      navigate('library');
    } else {
      emit('library');
    }
    toast(`Deleted playlist “${removed.name}”`);
  }

  function addTrackToPlaylist(playlistId, trackId) {
    const pl = state.userPlaylists.find((p) => p.id === playlistId);
    const t = getTrack(trackId);
    if (!pl || !t) return;
    if (pl.trackIds.includes(trackId)) {
      toast(`Already in “${pl.name}”`);
      return;
    }
    pl.trackIds.push(trackId);
    persist();
    emit('library');
    toast(`Added “${t.title}” to “${pl.name}”`);
  }

  function removeTrackFromPlaylist(playlistId, index) {
    const pl = state.userPlaylists.find((p) => p.id === playlistId);
    if (!pl) return;
    pl.trackIds.splice(index, 1);
    persist();
    emit('library');
  }

  function movePlaylistTrack(playlistId, index, dir) {
    const pl = state.userPlaylists.find((p) => p.id === playlistId);
    if (!pl) return;
    const target = index + dir;
    if (target < 0 || target >= pl.trackIds.length) return;
    const tmp = pl.trackIds[index];
    pl.trackIds[index] = pl.trackIds[target];
    pl.trackIds[target] = tmp;
    persist();
    emit('library');
  }

  /* Local Audio Import */
  function importLocalFiles(fileList) {
    const files = Array.from(fileList || []).filter((f) =>
      f.type.startsWith('audio/') || /\.(mp3|wav|m4a|flac|ogg|aac)$/i.test(f.name)
    );
    if (!files.length) {
      toast('No supported audio files found.');
      return;
    }
    let lastAdded = null;
    files.forEach((file, i) => {
      const id = 'loc-' + Date.now() + '-' + i;
      const url = audio.registerLocalFile(id, file);
      const cleanName = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
      const parts = cleanName.split(/\s+–\s+|\s+-\s+/);
      const artistName = parts.length > 1 ? parts[0].trim() : 'Local File';
      const title = parts.length > 1 ? parts.slice(1).join(' - ').trim() : cleanName;
      const track = {
        id,
        title: title || 'Imported Track',
        artistName,
        artistId: null,
        albumTitle: 'Local Library',
        albumId: null,
        duration: 180,
        plays: 'Local',
        bpm: 100,
        genre: 'Local Audio',
        explicit: false,
        lossless: /\.(flac|wav|m4a)$/i.test(file.name),
        atmos: false,
        isLocal: true,
        localUrl: url,
        palette: { bg: '#202026', a1: '#FA243C', a2: '#F4F4F6', style: 3 },
        lyrics: [{ time: 0, text: 'Local audio file playing through Cadence 6-Band EQ.' }]
      };
      state.localTracks.unshift(track);
      state.downloadedTrackIds.push(id);
      lastAdded = track;
    });
    persist();
    emit('library');
    toast(`Imported ${files.length} local audio file${files.length > 1 ? 's' : ''}`);
    if (lastAdded) {
      playTrack(lastAdded.id);
    }
  }

  /* Settings & Audio Controls */
  function setPlan(plan) {
    state.plan = plan === 'free' ? 'free' : 'premium';
    if (state.plan === 'free') {
      state.skipsRemaining = 6;
      state.offlineMode = false;
      state.smartShuffle = false;
    }
    persist();
    emit('all');
    toast(state.plan === 'premium' ? 'Cadence Premium unlocked — Lossless, Offline & AI DJ active' : 'Switched to Free Plan simulator');
  }

  function setAudioQuality(q) {
    const opt = D.QUALITY_OPTIONS.find((x) => x.id === q);
    if (!opt) return;
    if (opt.premium && !isPremium()) {
      openModal('premium', { reason: `${opt.label} (${opt.detail}) is included with Cadence Premium.` });
      return;
    }
    state.audioQuality = q;
    persist();
    emit('all');
    toast(`Audio quality set to ${opt.label}`);
  }

  function setEQPreset(name) {
    const preset = D.EQ_PRESETS[name];
    if (!preset) return;
    state.eqPreset = name;
    state.eqBands = preset.slice();
    audio.setEQ(state.eqBands);
    persist();
    emit('all');
  }

  function setEQBand(idx, value) {
    const val = Math.max(-12, Math.min(12, Number(value)));
    state.eqBands = state.eqBands.slice();
    state.eqBands[idx] = val;
    state.eqPreset = 'Custom';
    audio.setEQ(state.eqBands);
    persist();
    emit('eq');
  }

  function setCrossfade(sec) {
    state.crossfade = Math.max(0, Math.min(12, Number(sec)));
    audio.setAutoCrossfade(state.crossfade);
  audio.setGapless(state.gapless);
  audio.setFadeLengths({
    playFadeMs: state.playFadeMs,
    pauseFadeMs: state.pauseFadeMs,
    stopFadeMs: state.stopFadeMs,
    seekFadeMs: state.seekFadeMs
  });
  audio.setReplayGain({
    enabled: state.replayGainEnabled,
    source: state.replayGainSource,
    preampDb: state.replayGainPreampDb
  });
    persist();
    emit('all');
  }

  function toggleManualCrossfade() {
    state.manualCrossfade = !state.manualCrossfade;
    persist();
    emit('all');
    toast(state.manualCrossfade ? `Manual skip crossfade on (${state.manualCrossfadeDuration.toFixed(1)}s)` : 'Manual skip crossfade off');
  }

  function setManualCrossfadeDuration(sec) {
    state.manualCrossfadeDuration = Math.max(0.5, Math.min(8, Number(sec)));
    persist();
    emit('eq');
  }

  function setPreamp(db) {
    state.preampDb = Math.max(-12, Math.min(12, Number(db)));
    audio.setPreamp(state.preampDb);
    persist();
    emit('dsp');
  }

  function setBass(pct) {
    state.bassPct = Math.max(0, Math.min(100, Number(pct)));
    audio.setBass(state.bassPct);
    persist();
    emit('dsp');
  }

  function setTreble(pct) {
    state.treblePct = Math.max(0, Math.min(100, Number(pct)));
    audio.setTreble(state.treblePct);
    persist();
    emit('dsp');
  }

  function setParamBand(idx, patch) {
    if (!state.paramBands[idx]) return;
    state.paramBands = state.paramBands.map((b, i) => (i === idx ? Object.assign({}, b, patch) : b));
    audio.setParamBand(idx, patch);
    persist();
    emit('dsp');
  }

  function toggleLimiter() {
    state.limiterEnabled = !state.limiterEnabled;
    audio.setLimiter(state.limiterEnabled);
    persist();
    emit('all');
    toast(state.limiterEnabled ? 'Soft Limiter enabled' : 'Soft Limiter off');
  }

  function setTrackRating(trackId, val) {
    const cur = state.ratingByTrack[trackId] || 0;
    state.ratingByTrack[trackId] = cur === val ? 0 : val;
    persist();
    emit('playback');
  }

  function cycleVisualizerMode() {
    const order = ['off', 'fade', 'full'];
    state.visualizerMode = order[(order.indexOf(state.visualizerMode) + 1) % order.length];
    persist();
    emit('playback');
    toast(`Visualizer: ${state.visualizerMode.toUpperCase()}`);
  }

  function toggleAmbient() {
    state.ambientEnabled = !state.ambientEnabled;
    persist();
    emit('playback');
    toast(state.ambientEnabled ? 'Ambient backdrop enabled' : 'Ambient backdrop off');
  }

  function setLibraryCategory(cat) {
    state.libraryCategory = cat || null;
    emit('nav');
  }

  function updateSetting(key, value) {
    state[key] = value;
    if (['playFadeMs', 'pauseFadeMs', 'stopFadeMs', 'seekFadeMs'].includes(key)) {
      audio.setFadeLengths({
        playFadeMs: state.playFadeMs,
        pauseFadeMs: state.pauseFadeMs,
        stopFadeMs: state.stopFadeMs,
        seekFadeMs: state.seekFadeMs
      });
    } else if (key === 'gapless') {
      audio.setGapless(state.gapless);
    } else if (['replayGainEnabled', 'replayGainSource', 'replayGainPreampDb'].includes(key)) {
      audio.setReplayGain({
        enabled: state.replayGainEnabled,
        source: state.replayGainSource,
        preampDb: state.replayGainPreampDb
      });
    } else if (key === 'bgMode') {
      state.ambientEnabled = state.bgMode === 'ambient';
    } else if (key === 'keepScreenOn') {
      if (!('wakeLock' in navigator)) {
        state.keepScreenOn = false;
        toast('Wake Lock is not supported in this browser.');
      } else {
        syncWakeLock();
      }
    }
    applyDocumentAttrs();
    persist();
    emit('all');
  }

  function stopPlayback() {
    audio.stop();
    state.isPlaying = false;
    state.currentTime = 0;
    emit('playback');
  }

  function restoreDefaults(section) {
    if (section === 'look') {
      state.bgMode = 'ambient';
      state.customWallpaper = '';
      state.ambientEnabled = true;
      state.fontFamily = 'system';
      state.notificationStyle = 'auto';
      state.appIcon = 'crimson';
      state.animSpeed = 1.0;
      state.uiScale = 1.0;
      state.startAtLibrary = false;
      state.keepScreenOn = false;
      syncWakeLock();
      applyDocumentAttrs();
      toast('Look & feel restored to defaults');
    } else if (section === 'audio') {
      state.gapless = true;
      state.crossfade = 4;
      state.manualCrossfade = true;
      state.manualCrossfadeDuration = 2.0;
      state.playFadeMs = 220;
      state.pauseFadeMs = 280;
      state.stopFadeMs = 400;
      state.seekFadeMs = 120;
      state.replayGainEnabled = true;
      state.replayGainSource = 'track';
      state.replayGainPreampDb = 0;
      state.resumeAfterCall = true;
      state.resumeOnStart = false;
      state.resumeOnReopen = false;
      state.duckVolume = true;
      state.pauseOnFocusLoss = true;
      audio.setAutoCrossfade(state.crossfade);
      audio.setGapless(state.gapless);
      audio.setFadeLengths({ playFadeMs: 220, pauseFadeMs: 280, stopFadeMs: 400, seekFadeMs: 120 });
      audio.setReplayGain({ enabled: true, source: 'track', preampDb: 0 });
      toast('Audio settings restored to defaults');
    }
    persist();
    emit('all');
  }

  function toggleNormalize() {
    state.normalizeVolume = !state.normalizeVolume;
    audio.setNormalize(state.normalizeVolume);
    persist();
    emit('all');
  }

  function toggleMono() {
    state.monoAudio = !state.monoAudio;
    audio.setMono(state.monoAudio);
    persist();
    emit('all');
  }

  function toggleOfflineMode() {
    if (!isPremium() && !state.offlineMode) {
      openModal('premium', { reason: 'Offline Mode is a Premium feature.' });
      return;
    }
    state.offlineMode = !state.offlineMode;
    persist();
    emit('all');
    toast(state.offlineMode ? 'Offline Mode enabled — showing downloaded & local tracks' : 'Back online — full catalog available');
  }

  function setActiveDevice(deviceId) {
    state.activeDeviceId = deviceId;
    const d = getDevice(deviceId);
    persist();
    emit('all');
    toast(`Now playing on ${d.name}`);
  }

  /* AI DJ */
  function startAiDj(segIndex) {
    if (!isPremium()) {
      openModal('premium', { reason: 'AI DJ personalized sessions are a Premium feature.' });
      return;
    }
    const idx = segIndex != null ? segIndex % D.DJ_SEGMENTS.length : 0;
    const seg = D.DJ_SEGMENTS[idx];
    state.djActive = true;
    state.djSegmentIndex = idx;
    playTrack(seg.trackIds[0], seg.trackIds);
    toast(`AI DJ: ${seg.label}`);
  }

  function nextDjSegment() {
    startAiDj((state.djSegmentIndex + 1) % D.DJ_SEGMENTS.length);
  }

  /* Jam Session */
  function startJam() {
    if (!isPremium()) {
      openModal('premium', { reason: 'Listen Together / Jam Sessions are included with Premium.' });
      return;
    }
    const code = 'CAD-' + Math.floor(1000 + Math.random() * 9000);
    state.jamSession = {
      code,
      host: 'You',
      participants: [
        { name: 'You (Host)', initials: 'YO', color: '#FA243C' },
        { name: 'Maya Chen', initials: 'MC', color: '#2563EB' }
      ]
    };
    emit('all');
    toast(`Jam Session started • Code ${code}`);
  }

  function endJam() {
    state.jamSession = null;
    emit('all');
    toast('Jam Session ended');
  }

  /* Sleep Timer */
  function setSleepTimer(minutes, atEnd) {
    if (sleepInterval) {
      clearInterval(sleepInterval);
      sleepInterval = null;
    }
    state.sleepAtTrackEnd = Boolean(atEnd);
    if (atEnd) {
      state.sleepTimerMinutes = 0;
      state.sleepTimerEndsAt = null;
      toast('Sleep timer set to end of current track');
    } else if (minutes > 0) {
      state.sleepTimerMinutes = minutes;
      state.sleepTimerEndsAt = Date.now() + minutes * 60000;
      toast(`Sleep timer set for ${minutes} minutes`);
      sleepInterval = setInterval(() => {
        if (state.sleepTimerEndsAt && Date.now() >= state.sleepTimerEndsAt) {
          clearInterval(sleepInterval);
          sleepInterval = null;
          state.sleepTimerEndsAt = null;
          state.sleepTimerMinutes = 0;
          audio.pause();
          state.isPlaying = false;
          toast('Sleep timer finished — playback paused');
          emit('playback');
        }
      }, 5000);
    } else {
      state.sleepTimerMinutes = 0;
      state.sleepTimerEndsAt = null;
      toast('Sleep timer off');
    }
    emit('all');
  }

  /* Right Panel, Sheets, Modals */
  function setRightPanel(panel) {
    state.rightPanel = state.rightPanel === panel ? 'none' : panel;
    emit('chrome');
  }

  function openModal(type, payload) {
    state.modal = { type, payload: payload || {} };
    emit('modal');
  }

  function closeModal() {
    state.modal = null;
    emit('modal');
  }

  function addRecentSearch(term) {
    const clean = (term || '').trim();
    if (!clean) return;
    state.recentSearches = [clean].concat(state.recentSearches.filter((x) => x.toLowerCase() !== clean.toLowerCase())).slice(0, 6);
    persist();
  }

  function resetAllData() {
    localStorage.removeItem(STORAGE_KEY);
    location.reload();
  }

  /* Wire Audio Engine Callbacks */
  audio.setVolume(state.volume);
  audio.setEQ(state.eqBands);
  audio.setPreamp(state.preampDb);
  audio.setBass(state.bassPct);
  audio.setTreble(state.treblePct);
  audio.setLimiter(state.limiterEnabled);
  state.paramBands.forEach((b, i) => audio.setParamBand(i, b));
  audio.setNormalize(state.normalizeVolume);
  audio.setMono(state.monoAudio);
  audio.setPlaybackRate(state.playbackRate);
  audio.setAutoCrossfade(state.crossfade);
  audio.setGapless(state.gapless);
  audio.setFadeLengths({
    playFadeMs: state.playFadeMs,
    pauseFadeMs: state.pauseFadeMs,
    stopFadeMs: state.stopFadeMs,
    seekFadeMs: state.seekFadeMs
  });
  audio.setReplayGain({
    enabled: state.replayGainEnabled,
    source: state.replayGainSource,
    preampDb: state.replayGainPreampDb
  });

  const initialTrack = getTrack(state.currentTrackId) || D.TRACKS[0];
  if (initialTrack) {
    state.currentTrackId = initialTrack.id;
    state.duration = initialTrack.duration;
  }

  audio.onTimeUpdate = (t, d) => {
    state.currentTime = t;
    state.duration = d;
    emit('time');
  };
  audio.onEnded = () => {
    nextTrack(true);
  };
  audio.onAutoCrossfade = (dur) => {
    if (state.sleepAtTrackEnd) return;
    if (state.repeat === 'one') return;
    nextTrack(true, { fromAutoFade: true, fadeDuration: dur });
  };
  audio.onCrossfadeChange = (active) => {
    state.isCrossfading = active;
    emit('crossfade');
  };

  applyDocumentAttrs();

  global.CadenceState = {
    state,
    subscribe,
    emit,
    persist,
    setToastHandler,
    toast,
    allTracks,
    getTrack,
    getArtist,
    getAlbum,
    allPlaylists,
    getPlaylist,
    getDevice,
    isPremium,
    formatTime,
    getQualityBadge,
    navigate,
    toggleTheme,
    setPreviewMode,
    playTrack,
    togglePlay,
    nextTrack,
    prevTrack,
    seek,
    setVolume,
    toggleMute,
    toggleShuffle,
    toggleSmartShuffle,
    cycleRepeat,
    setPlaybackRate,
    addToQueue,
    moveQueueItem,
    removeQueueItem,
    clearQueue,
    toggleLike,
    toggleDownload,
    downloadList,
    toggleFollowArtist,
    toggleRsvpConcert,
    createPlaylist,
    updatePlaylist,
    deletePlaylist,
    addTrackToPlaylist,
    removeTrackFromPlaylist,
    movePlaylistTrack,
    importLocalFiles,
    setPlan,
    setAudioQuality,
    setEQPreset,
    setEQBand,
    setCrossfade,
    toggleManualCrossfade,
    setManualCrossfadeDuration,
    setPreamp,
    setBass,
    setTreble,
    setParamBand,
    toggleLimiter,
    setTrackRating,
    cycleVisualizerMode,
    toggleAmbient,
    setLibraryCategory,
    updateSetting,
    stopPlayback,
    restoreDefaults,
    ICON_SVGS,
    toggleNormalize,
    toggleMono,
    toggleOfflineMode,
    setActiveDevice,
    startAiDj,
    nextDjSegment,
    startJam,
    endJam,
    setSleepTimer,
    setRightPanel,
    openModal,
    closeModal,
    addRecentSearch,
    resetAllData
  };
})(window);
