/* ==========================================================================
   Cadence App Bootstrapper — Event Delegation, Shortcuts, Import & Toasts
   ========================================================================== */
(function () {
  'use strict';

  const D = window.CadenceData;
  const A = window.CadenceArt;
  const S = window.CadenceState;
  const V = window.CadenceViews;
  const C = window.CadenceChrome;

  /* Toast Manager */
  function showToast(message) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const node = document.createElement('div');
    node.className = 'toast';
    node.innerHTML = `<span class="toast-dot"></span><span>${A.esc(message)}</span>`;
    container.appendChild(node);
    setTimeout(() => {
      node.style.opacity = '0';
      node.style.transition = 'opacity 0.2s ease';
      setTimeout(() => node.remove(), 220);
    }, 2800);
  }
  S.setToastHandler(showToast);

  function renderMain() {
    const el = document.getElementById('main-content');
    if (!el) return;
    el.innerHTML = V.renderMainView();
  }

  function renderAll() {
    C.renderSidebar();
    C.renderTopbar();
    C.renderMobileChrome();
    C.renderBanners();
    renderMain();
    C.renderRightPanel();
    C.renderNowPlayingSheet();
    C.renderLyricsTheater();
    C.renderModal();
    C.renderCommandPalette();
  }

  S.subscribe((_, reason) => {
    if (reason === 'time') {
      C.updateTimeUI();
      return;
    }
    if (reason === 'volume') {
      C.renderTopbar();
      return;
    }
    if (reason === 'dsp') {
      return;
    }
    if (reason === 'crossfade') {
      C.renderTopbar();
      C.renderMobileChrome();
      return;
    }
    if (reason === 'eq') {
      S.state.eqBands.forEach((val, idx) => {
        const lbl = document.querySelector(`[data-eq-val="${idx}"]`);
        if (lbl) lbl.textContent = `${val > 0 ? '+' : ''}${Number(val).toFixed(1)} dB`;
      });
      return;
    }
    if (reason === 'modal') {
      C.renderModal();
      return;
    }
    if (reason === 'queue') {
      C.renderRightPanel();
      C.renderNowPlayingSheet();
      return;
    }
    if (reason === 'chrome') {
      C.renderSidebar();
      C.renderTopbar();
      C.renderMobileChrome();
      C.renderBanners();
      C.renderRightPanel();
      C.renderNowPlayingSheet();
      C.renderLyricsTheater();
      renderMain();
      return;
    }
    if (reason === 'playback') {
      C.renderTopbar();
      C.renderMobileChrome();
      C.renderRightPanel();
      C.renderNowPlayingSheet();
      C.renderLyricsTheater();
      if (['home', 'browse', 'library', 'playlist', 'album', 'artist', 'dj', 'search'].includes(S.state.view)) {
        renderMain();
      }
      return;
    }
    renderAll();
  });

  function copyToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast('Copied to clipboard!')).catch(() => showToast(text));
    } else {
      showToast('Copied: ' + text);
    }
  }

  function triggerLocalImport() {
    const inp = document.getElementById('local-audio-input');
    if (inp) {
      inp.value = '';
      inp.click();
    }
  }

  /* Global Click Delegation */
  document.addEventListener('click', (e) => {
    // Click outside modal card closes modal
    if (e.target.id === 'modal-root') {
      S.closeModal();
      return;
    }
    // Click outside command palette closes it
    if (e.target.id === 'command-palette') {
      S.state.cmdPaletteOpen = false;
      C.renderCommandPalette();
      return;
    }

    // LCD Progress Scrubbing
    const seekBar = e.target.closest('[data-role="seek-bar"]');
    if (seekBar) {
      const rect = seekBar.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      S.seek(ratio * (S.state.duration || 100));
      return;
    }

    const trigger = e.target.closest('[data-action]');
    if (!trigger) return;
    const action = trigger.getAttribute('data-action');
    const st = S.state;

    // Prevent bubbling to outer card when pressing nested buttons (like play FAB or heart inside a card)
    if (['play-track', 'play-playlist', 'play-album', 'toggle-like', 'toggle-download', 'open-add-playlist', 'queue-next', 'pl-move', 'pl-remove'].includes(action)) {
      e.stopPropagation();
    }

    switch (action) {
      case 'navigate':
        S.navigate(trigger.getAttribute('data-view'), trigger.getAttribute('data-param'));
        break;
      case 'nav-lib':
        st.libraryTab = trigger.getAttribute('data-tab') || 'songs';
        S.navigate('library');
        break;
      case 'set-lib-tab':
        st.libraryTab = trigger.getAttribute('data-value') || 'songs';
        renderMain();
        C.renderSidebar();
        break;
      case 'set-search-filter':
        st.searchFilter = trigger.getAttribute('data-value') || 'all';
        renderMain();
        break;
      case 'apply-search': {
        const term = trigger.getAttribute('data-term') || '';
        st.searchQuery = term;
        S.addRecentSearch(term);
        S.navigate('search');
        break;
      }
      case 'browse-genre': {
        const genre = trigger.getAttribute('data-genre') || '';
        st.searchQuery = genre;
        st.searchFilter = 'songs';
        S.navigate('search');
        break;
      }
      case 'play-track': {
        const id = trigger.getAttribute('data-id');
        const qStr = trigger.getAttribute('data-queue');
        const q = qStr ? qStr.split(',').filter(Boolean) : null;
        if (st.currentTrackId === id && !q) {
          S.togglePlay();
        } else {
          S.playTrack(id, q);
        }
        break;
      }
      case 'play-playlist': {
        const pl = S.getPlaylist(trigger.getAttribute('data-id'));
        if (pl && pl.trackIds.length) S.playTrack(pl.trackIds[0], pl.trackIds);
        break;
      }
      case 'play-album': {
        const albId = trigger.getAttribute('data-id');
        const tracks = D.TRACKS.filter((t) => t.albumId === albId).map((t) => t.id);
        if (tracks.length) S.playTrack(tracks[0], tracks);
        break;
      }
      case 'toggle-play': S.togglePlay(); break;
      case 'prev-track': S.prevTrack(); break;
      case 'next-track': S.nextTrack(false); break;
      case 'toggle-mute': S.toggleMute(); break;
      case 'toggle-shuffle': S.toggleShuffle(); break;
      case 'toggle-smart-shuffle': S.toggleSmartShuffle(); break;
      case 'cycle-repeat': S.cycleRepeat(); break;
      case 'set-speed':
        S.setPlaybackRate(Number(trigger.getAttribute('data-value')));
        renderMain();
        break;
      case 'seek-to':
        S.seek(Number(trigger.getAttribute('data-time')) || 0);
        break;
      case 'toggle-like': S.toggleLike(trigger.getAttribute('data-id')); break;
      case 'toggle-download': S.toggleDownload(trigger.getAttribute('data-id')); break;
      case 'download-list':
        S.downloadList((trigger.getAttribute('data-ids') || '').split(',').filter(Boolean), trigger.getAttribute('data-label') || 'item');
        break;
      case 'toggle-follow': S.toggleFollowArtist(trigger.getAttribute('data-id')); break;
      case 'toggle-rsvp': S.toggleRsvpConcert(trigger.getAttribute('data-id')); break;
      case 'queue-next': S.addToQueue(trigger.getAttribute('data-id'), true); break;
      case 'queue-move': S.moveQueueItem(Number(trigger.getAttribute('data-index')), Number(trigger.getAttribute('data-dir'))); break;
      case 'queue-remove': S.removeQueueItem(Number(trigger.getAttribute('data-index'))); break;
      case 'clear-queue': S.clearQueue(); break;
      case 'pl-move': S.movePlaylistTrack(trigger.getAttribute('data-playlist'), Number(trigger.getAttribute('data-index')), Number(trigger.getAttribute('data-dir'))); break;
      case 'pl-remove': S.removeTrackFromPlaylist(trigger.getAttribute('data-playlist'), Number(trigger.getAttribute('data-index'))); break;
      case 'delete-playlist': S.deletePlaylist(trigger.getAttribute('data-id')); break;
      case 'toggle-panel': S.setRightPanel(trigger.getAttribute('data-panel')); break;
      case 'close-panel':
        st.rightPanel = 'none';
        C.renderRightPanel();
        C.renderTopbar();
        break;
      case 'toggle-karaoke':
        st.karaokeMode = !st.karaokeMode;
        S.persist();
        C.renderRightPanel();
        C.renderLyricsTheater();
        C.renderNowPlayingSheet();
        break;
      case 'open-lyrics-theater':
        st.lyricsTheaterOpen = true;
        C.renderLyricsTheater();
        break;
      case 'close-lyrics-theater':
        st.lyricsTheaterOpen = false;
        C.renderLyricsTheater();
        break;
      case 'open-np-sheet':
        st.npSheetOpen = true;
        C.renderNowPlayingSheet();
        break;
      case 'close-np-sheet':
        st.npSheetOpen = false;
        C.renderNowPlayingSheet();
        break;
      case 'set-np-tab':
        st.npSheetTab = trigger.getAttribute('data-value') || 'player';
        C.renderNowPlayingSheet();
        break;
      case 'open-eq-jump':
        st.npSheetOpen = false;
        C.renderNowPlayingSheet();
        S.navigate('settings');
        break;
      case 'open-cmd':
        st.cmdPaletteOpen = true;
        C.renderCommandPalette();
        break;
      case 'close-cmd':
        st.cmdPaletteOpen = false;
        C.renderCommandPalette();
        break;
      case 'cmd-play':
        st.cmdPaletteOpen = false;
        C.renderCommandPalette();
        S.playTrack(trigger.getAttribute('data-id'));
        break;
      case 'cmd-nav':
        st.cmdPaletteOpen = false;
        C.renderCommandPalette();
        S.navigate(trigger.getAttribute('data-view'), trigger.getAttribute('data-param'));
        break;
      case 'cmd-quick': {
        st.cmdPaletteOpen = false;
        C.renderCommandPalette();
        const q = trigger.getAttribute('data-quick');
        if (q === 'start-ai-dj') { S.navigate('dj'); S.startAiDj(0); }
        else if (q === 'toggle-theme') S.toggleTheme();
        else if (q === 'toggle-preview') S.setPreviewMode(st.previewMode === 'mobile' ? 'desktop' : 'mobile');
        else if (q === 'trigger-import') triggerLocalImport();
        else if (q === 'nav-settings') S.navigate('settings');
        break;
      }
      case 'toggle-theme': S.toggleTheme(); break;
      case 'set-theme': {
        const val = trigger.getAttribute('data-value');
        if (st.theme !== val) S.toggleTheme();
        break;
      }
      case 'set-preview':
        S.setPreviewMode(trigger.getAttribute('data-value') || 'auto');
        showToast(st.previewMode === 'mobile' ? 'Showing Mobile Version preview (390×844)' : 'Showing PC Desktop Version');
        break;
      case 'set-plan':
        S.closeModal();
        S.setPlan(trigger.getAttribute('data-value'));
        break;
      case 'toggle-offline': S.toggleOfflineMode(); break;
      case 'open-create-playlist': S.openModal('create-playlist'); break;
      case 'open-edit-playlist': S.openModal('edit-playlist', { id: trigger.getAttribute('data-id') }); break;
      case 'open-add-playlist': S.openModal('add-playlist', { trackId: trigger.getAttribute('data-id') }); break;
      case 'confirm-add-pl':
        S.addTrackToPlaylist(trigger.getAttribute('data-playlist'), trigger.getAttribute('data-track'));
        S.closeModal();
        break;
      case 'open-devices': S.openModal('devices'); break;
      case 'select-device': S.setActiveDevice(trigger.getAttribute('data-id')); break;
      case 'open-jam': S.openModal('jam'); break;
      case 'start-jam': S.startJam(); S.openModal('jam'); break;
      case 'end-jam': S.endJam(); S.closeModal(); break;
      case 'open-sleep': S.openModal('sleep'); break;
      case 'set-sleep':
        S.setSleepTimer(Number(trigger.getAttribute('data-min')), trigger.getAttribute('data-end') === '1');
        S.closeModal();
        break;
      case 'open-share':
        S.openModal('share', { title: trigger.getAttribute('data-title'), sub: trigger.getAttribute('data-sub') });
        break;
      case 'open-shortcuts': S.openModal('shortcuts'); break;
      case 'close-modal': S.closeModal(); break;
      case 'copy-text': copyToClipboard(trigger.getAttribute('data-text') || ''); break;
      case 'start-ai-dj': {
        const seg = trigger.getAttribute('data-seg');
        S.startAiDj(seg != null ? Number(seg) : 0);
        if (st.view !== 'dj') S.navigate('dj');
        break;
      }
      case 'next-dj-seg': S.nextDjSegment(); break;
      case 'open-queue-modal':
        S.openModal('queue-manager');
        break;
      case 'qm-move':
        S.moveQueueItem(Number(trigger.getAttribute('data-index')), Number(trigger.getAttribute('data-dir')));
        S.openModal('queue-manager');
        break;
      case 'qm-remove':
        S.removeQueueItem(Number(trigger.getAttribute('data-index')));
        S.openModal('queue-manager');
        break;
      case 'qm-add':
        S.addToQueue(trigger.getAttribute('data-id'), trigger.getAttribute('data-next') === '1');
        S.openModal('queue-manager');
        break;
      case 'set-settings-section':
        st.settingsSection = trigger.getAttribute('data-section') || 'look';
        renderMain();
        break;
      case 'set-app-icon':
        S.updateSetting('appIcon', trigger.getAttribute('data-value'));
        showToast('App icon updated');
        break;
      case 'trigger-wallpaper': {
        const wi = document.getElementById('wallpaper-input');
        if (wi) { wi.value = ''; wi.click(); }
        break;
      }
      case 'clear-wallpaper':
        S.updateSetting('customWallpaper', '');
        if (st.bgMode === 'wallpaper') S.updateSetting('bgMode', 'ambient');
        showToast('Custom wallpaper removed');
        break;
      case 'restore-section':
        S.restoreDefaults(trigger.getAttribute('data-section'));
        break;
      case 'stop-playback':
        S.stopPlayback();
        showToast(`Stopped with ${st.stopFadeMs} ms fade`);
        break;
      case 'open-signal-chain':
        if (window.CadencePoweramp) window.CadencePoweramp.openSignalChainModal();
        break;
      case 'pa-rate':
        S.setTrackRating(trigger.getAttribute('data-id'), Number(trigger.getAttribute('data-val')));
        break;
      case 'pa-cycle-viz':
        S.cycleVisualizerMode();
        break;
      case 'pa-prev-anim':
        if (window.CadencePoweramp) window.CadencePoweramp.animateSkip('prev');
        else S.prevTrack();
        break;
      case 'pa-next-anim':
        if (window.CadencePoweramp) window.CadencePoweramp.animateSkip('next');
        else S.nextTrack(false);
        break;
      case 'seek-rel':
        S.seek(S.state.currentTime + (Number(trigger.getAttribute('data-delta')) || 0));
        break;
      case 'pa-toggle-eq-mode':
        st.eqMode = st.eqMode === 'graphic' ? 'param' : 'graphic';
        S.persist();
        renderMain();
        break;
      case 'pa-toggle-limiter':
        S.toggleLimiter();
        break;
      case 'pa-reset-dsp':
        S.setPreamp(0);
        S.setBass(50);
        S.setTreble(50);
        S.setParamBand(0, { freq: 100, gain: 0, q: 1.0 });
        S.setParamBand(1, { freq: 3200, gain: 0, q: 1.0 });
        renderMain();
        showToast('DSP tone & parametric EQ reset to flat');
        break;
      case 'pa-jump': {
        st.npSheetOpen = false;
        const v = trigger.getAttribute('data-view');
        if (v === 'dj') S.navigate('eq');
        else if (v === 'library') { st.libraryCategory = null; S.navigate('library'); }
        else S.navigate(v);
        C.renderNowPlayingSheet();
        break;
      }
      case 'pa-open-lib-cat': {
        const cat = trigger.getAttribute('data-cat') || '';
        if (!cat) {
          S.state.libraryCategory = null;
          S.navigate('library');
          break;
        }
        if (cat === 'genres') { S.navigate('browse'); break; }
        if (cat === 'streams') { S.navigate('podcasts'); break; }
        if (cat === 'queue') { S.setRightPanel('queue'); S.navigate('library'); st.libraryTab = 'songs'; st.libraryCategory = cat; break; }
        if (cat === 'most-played') { S.navigate('stats'); break; }
        const tabMap = {
          songs: 'songs', local: 'local', hierarchy: 'local',
          albums: 'albums', artists: 'artists', 'album-artists': 'artists',
          years: 'albums', composers: 'artists', playlists: 'playlists',
          bookmarks: 'downloaded', 'top-rated': 'songs', 'low-rated': 'songs',
          'recent-played': 'songs', 'recent-added': 'local'
        };
        st.libraryTab = tabMap[cat] || 'songs';
        st.libraryCategory = cat;
        S.navigate('library');
        break;
      }
      case 'trigger-import': triggerLocalImport(); break;
      case 'reset-data':
        if (confirm('Reset all custom playlists, likes, stats, and settings?')) S.resetAllData();
        break;
    }
  });

  /* Form Submissions (Create / Edit Playlist) */
  document.addEventListener('submit', (e) => {
    if (e.target.id === 'playlist-form') {
      e.preventDefault();
      const fd = new FormData(e.target);
      const editId = e.target.getAttribute('data-edit-id');
      const name = String(fd.get('name') || '').trim();
      const description = String(fd.get('description') || '').trim();
      const collaborative = fd.get('collaborative') === 'on';
      if (editId) {
        S.updatePlaylist(editId, { name, description, collaborative });
      } else {
        const pl = S.createPlaylist(name, description, collaborative);
        S.navigate('playlist', pl.id);
      }
      S.closeModal();
    }
  });

  /* Live Inputs & Sliders */
  document.addEventListener('input', (e) => {
    const t = e.target;
    if (t.matches('[data-role="volume-slider"]')) {
      S.setVolume(Number(t.value));
      return;
    }
    if (t.matches('[data-role="np-seek"]')) {
      S.seek(Number(t.value));
      return;
    }
    if (t.id === 'cmd-input') {
      C.renderCmdResults(t.value);
      return;
    }
    if (t.id === 'page-search-input') {
      S.state.searchQuery = t.value;
      const pos = t.selectionStart;
      renderMain();
      const next = document.getElementById('page-search-input');
      if (next) { next.focus(); try { next.setSelectionRange(pos, pos); } catch (_) {} }
      return;
    }
    if (t.id === 'lib-filter-input') {
      S.state.libraryQuery = t.value;
      const pos = t.selectionStart;
      renderMain();
      const next = document.getElementById('lib-filter-input');
      if (next) { next.focus(); try { next.setSelectionRange(pos, pos); } catch (_) {} }
      return;
    }
    if (t.hasAttribute('data-eq-band')) {
      S.setEQBand(Number(t.getAttribute('data-eq-band')), Number(t.value));
      return;
    }
    if (t.id === 'settings-search-input') {
      S.state.settingsSearch = t.value;
      const pos = t.selectionStart;
      renderMain();
      const next = document.getElementById('settings-search-input');
      if (next) { next.focus(); try { next.setSelectionRange(pos, pos); } catch (_) {} }
      return;
    }
    const paSet = t.getAttribute('data-pa-setting');
    if (paSet && t.type === 'range') {
      const val = Number(t.value);
      S.state[paSet] = val;
      if (paSet === 'animSpeed') {
        const l = document.getElementById('anim-speed-val');
        if (l) l.textContent = `${val.toFixed(2)}×`;
        document.documentElement.style.setProperty('--anim-speed', String(val));
      } else if (paSet === 'uiScale') {
        const l = document.getElementById('ui-scale-val');
        if (l) l.textContent = `${Math.round(val * 100)}%`;
        document.documentElement.style.fontSize = `${Math.round(14 * val * 10) / 10}px`;
      } else if (paSet === 'playFadeMs') {
        const l = document.getElementById('play-fade-val');
        if (l) l.textContent = `${val} ms`;
        window.CadenceAudio.setFadeLengths({ playFadeMs: val });
      } else if (paSet === 'pauseFadeMs') {
        const l = document.getElementById('pause-fade-val');
        if (l) l.textContent = `${val} ms`;
        window.CadenceAudio.setFadeLengths({ pauseFadeMs: val });
      } else if (paSet === 'stopFadeMs') {
        const l = document.getElementById('stop-fade-val');
        if (l) l.textContent = `${val} ms`;
        window.CadenceAudio.setFadeLengths({ stopFadeMs: val });
      } else if (paSet === 'seekFadeMs') {
        const l = document.getElementById('seek-fade-val');
        if (l) l.textContent = `${val} ms`;
        window.CadenceAudio.setFadeLengths({ seekFadeMs: val });
      } else if (paSet === 'replayGainPreampDb') {
        const l = document.getElementById('rg-preamp-val');
        if (l) l.textContent = `${val > 0 ? '+' : ''}${val.toFixed(1)} dB`;
        window.CadenceAudio.setReplayGain({ preampDb: val });
      }
      S.persist();
      return;
    }
    if (t.getAttribute('data-setting') === 'crossfade') {
      const lbl = document.getElementById('crossfade-val');
      if (lbl) lbl.textContent = `${t.value}s`;
      S.setCrossfade(Number(t.value));
      return;
    }
    if (t.getAttribute('data-setting') === 'manualCrossfadeDuration') {
      const lbl = document.getElementById('manual-crossfade-val');
      if (lbl) lbl.textContent = `${Number(t.value).toFixed(1)}s`;
      S.setManualCrossfadeDuration(Number(t.value));
    }
  });

  document.addEventListener('change', (e) => {
    const t = e.target;
    if (t.id === 'wallpaper-input' && t.files && t.files[0]) {
      const reader = new FileReader();
      reader.onload = () => {
        S.updateSetting('customWallpaper', String(reader.result || ''));
        S.updateSetting('bgMode', 'wallpaper');
        showToast('Custom wallpaper applied & saved!');
      };
      reader.readAsDataURL(t.files[0]);
      return;
    }
    const paSet = t.getAttribute('data-pa-setting');
    if (paSet) {
      if (t.type === 'checkbox') S.updateSetting(paSet, t.checked);
      else S.updateSetting(paSet, t.type === 'range' ? Number(t.value) : t.value);
      return;
    }
    if (t.id === 'local-audio-input') {
      S.importLocalFiles(t.files);
      return;
    }
    if (t.id === 'lib-sort-select') {
      S.state.librarySort = t.value;
      renderMain();
      return;
    }
    const setting = t.getAttribute('data-setting');
    if (setting === 'audioQuality') S.setAudioQuality(t.value);
    else if (setting === 'eqPreset') S.setEQPreset(t.value);
    else if (setting === 'playbackRate') S.setPlaybackRate(Number(t.value));
    else if (setting === 'normalizeVolume') S.toggleNormalize();
    else if (setting === 'manualCrossfade') S.toggleManualCrossfade();
    else if (setting === 'monoAudio') S.toggleMono();
    else if (setting === 'offlineMode') S.toggleOfflineMode();
  });

  /* Keyboard Shortcuts */
  document.addEventListener('keydown', (e) => {
    const tag = (e.target && e.target.tagName) || '';
    const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      S.state.cmdPaletteOpen = !S.state.cmdPaletteOpen;
      C.renderCommandPalette();
      return;
    }
    if (e.key === 'Escape') {
      if (S.state.cmdPaletteOpen) { S.state.cmdPaletteOpen = false; C.renderCommandPalette(); }
      else if (S.state.modal) S.closeModal();
      else if (S.state.lyricsTheaterOpen) { S.state.lyricsTheaterOpen = false; C.renderLyricsTheater(); }
      else if (S.state.npSheetOpen) { S.state.npSheetOpen = false; C.renderNowPlayingSheet(); }
      return;
    }
    if (typing) return;

    if (e.code === 'Space') { e.preventDefault(); S.togglePlay(); }
    else if (e.key === 'ArrowRight' && e.shiftKey) S.nextTrack(false);
    else if (e.key === 'ArrowLeft' && e.shiftKey) S.prevTrack();
    else if (e.key === 'ArrowRight') S.seek(S.state.currentTime + 10);
    else if (e.key === 'ArrowLeft') S.seek(S.state.currentTime - 10);
    else if (e.key.toLowerCase() === 'm') S.toggleMute();
    else if (e.key.toLowerCase() === 'l') S.toggleLike(S.state.currentTrackId);
    else if (e.key.toLowerCase() === 'y') S.setRightPanel('lyrics');
    else if (e.key.toLowerCase() === 'q') S.setRightPanel('queue');
  });

  /* Global Drag & Drop Local Audio Files */
  let dragDepth = 0;
  const dropOverlay = document.getElementById('drop-overlay');
  const dropIcon = document.getElementById('drop-overlay-icon');
  if (dropIcon) dropIcon.innerHTML = A.icon('upload', 44);

  document.addEventListener('dragenter', (e) => {
    if (e.dataTransfer && Array.from(e.dataTransfer.types || []).includes('Files')) {
      dragDepth++;
      if (dropOverlay) dropOverlay.hidden = false;
    }
  });
  document.addEventListener('dragover', (e) => {
    if (e.dataTransfer && Array.from(e.dataTransfer.types || []).includes('Files')) {
      e.preventDefault();
    }
  });
  document.addEventListener('dragleave', () => {
    dragDepth = Math.max(0, dragDepth - 1);
    if (dragDepth === 0 && dropOverlay) dropOverlay.hidden = true;
  });
  document.addEventListener('drop', (e) => {
    if (dropOverlay) dropOverlay.hidden = true;
    dragDepth = 0;
    if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) {
      e.preventDefault();
      S.importLocalFiles(e.dataTransfer.files);
    }
  });

  /* Register Service Worker when served over http/https */
  if ('serviceWorker' in navigator && /^https?:/.test(location.protocol)) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  /* Initial Render */
  renderAll();
})();
