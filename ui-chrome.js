/* ==========================================================================
   Cadence Shell Chrome — Desktop Sidebar, Unified Top Bar, Right Panel,
   Mobile Tab Bar & Mini-Player, Now Playing Sheet, Lyrics Theater & Modals
   ========================================================================== */
(function (global) {
  'use strict';

  const D = global.CadenceData;
  const A = global.CadenceArt;
  const S = global.CadenceState;
  const V = global.CadenceViews;

  /* 1. Desktop Left Sidebar */
  function renderSidebar() {
    const el = document.getElementById('desktop-sidebar');
    if (!el) return;
    const st = S.state;
    const isActive = (v, p) => st.view === v && (p == null || st.viewParam === p);

    el.innerHTML = `
      <div class="sidebar-brand">
        <button type="button" class="sidebar-logo" data-action="navigate" data-view="home">
          <span class="sidebar-logo-mark">
            <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
              <rect x="3" y="9" width="3" height="6" rx="1.5" fill="#fff"/>
              <rect x="8.5" y="5" width="3" height="14" rx="1.5" fill="#fff"/>
              <rect x="14" y="7.5" width="3" height="9" rx="1.5" fill="#fff"/>
              <rect x="19.5" y="4" width="3" height="16" rx="1.5" fill="#fff"/>
            </svg>
          </span>
          <span>Cadence</span>
        </button>
        <button type="button" class="icon-btn" title="Switch to Mobile Preview" data-action="set-preview" data-value="mobile">${A.icon('phone', 16)}</button>
      </div>

      <button type="button" class="sidebar-search-btn" data-action="open-cmd">
        <span style="display:flex; align-items:center; gap:7px;">${A.icon('search', 14)} Search</span>
        <span class="kbd-hint">Ctrl K</span>
      </button>

      <div class="sidebar-section">
        <div class="sidebar-section-header"><span>Discover</span></div>
        <button type="button" class="nav-item ${isActive('home') ? 'is-active' : ''}" data-action="navigate" data-view="home">
          <span class="nav-item-left">${A.icon('home', 17)}<span class="nav-item-label">Listen Now</span></span>
        </button>
        <button type="button" class="nav-item ${isActive('browse') ? 'is-active' : ''}" data-action="navigate" data-view="browse">
          <span class="nav-item-left">${A.icon('browse', 17)}<span class="nav-item-label">Browse</span></span>
        </button>
        <button type="button" class="nav-item ${isActive('dj') ? 'is-active' : ''}" data-action="navigate" data-view="dj">
          <span class="nav-item-left">${A.icon('dj', 17)}<span class="nav-item-label">AI DJ</span></span>
          <span class="badge badge-accent">AI</span>
        </button>
        <button type="button" class="nav-item ${isActive('podcasts') ? 'is-active' : ''}" data-action="navigate" data-view="podcasts">
          <span class="nav-item-left">${A.icon('podcasts', 17)}<span class="nav-item-label">Podcasts</span></span>
        </button>
        <button type="button" class="nav-item ${isActive('concerts') ? 'is-active' : ''}" data-action="navigate" data-view="concerts">
          <span class="nav-item-left">${A.icon('concerts', 17)}<span class="nav-item-label">Concerts</span></span>
        </button>
      </div>

      <div class="sidebar-section">
        <div class="sidebar-section-header"><span>Library</span></div>
        <button type="button" class="nav-item ${isActive('library') && st.libraryTab === 'songs' ? 'is-active' : ''}" data-action="nav-lib" data-tab="songs">
          <span class="nav-item-left">${A.icon('heart', 17)}<span class="nav-item-label">Liked Songs</span></span>
          <span class="nav-item-count">${st.likedTrackIds.length}</span>
        </button>
        <button type="button" class="nav-item ${isActive('library') && st.libraryTab === 'albums' ? 'is-active' : ''}" data-action="nav-lib" data-tab="albums">
          <span class="nav-item-left">${A.icon('albums', 17)}<span class="nav-item-label">Albums</span></span>
        </button>
        <button type="button" class="nav-item ${isActive('library') && st.libraryTab === 'artists' ? 'is-active' : ''}" data-action="nav-lib" data-tab="artists">
          <span class="nav-item-left">${A.icon('artists', 17)}<span class="nav-item-label">Artists</span></span>
        </button>
        <button type="button" class="nav-item ${isActive('library') && st.libraryTab === 'downloaded' ? 'is-active' : ''}" data-action="nav-lib" data-tab="downloaded">
          <span class="nav-item-left">${A.icon('download', 17)}<span class="nav-item-label">Downloaded</span></span>
          <span class="nav-item-count">${st.downloadedTrackIds.length}</span>
        </button>
        <button type="button" class="nav-item ${isActive('library') && st.libraryTab === 'local' ? 'is-active' : ''}" data-action="nav-lib" data-tab="local">
          <span class="nav-item-left">${A.icon('folder', 17)}<span class="nav-item-label">Local Files</span></span>
          <span class="nav-item-count">${st.localTracks.length}</span>
        </button>
        <button type="button" class="nav-item ${isActive('stats') ? 'is-active' : ''}" data-action="navigate" data-view="stats">
          <span class="nav-item-left">${A.icon('stats', 17)}<span class="nav-item-label">Wrapped Stats</span></span>
        </button>
      </div>

      <div class="sidebar-section">
        <div class="sidebar-section-header">
          <span>Playlists</span>
          <button type="button" class="icon-btn" style="width:22px; height:22px;" title="New Playlist" data-action="open-create-playlist">${A.icon('plus', 14)}</button>
        </div>
        ${st.userPlaylists.map((pl) => `
          <button type="button" class="nav-item is-playlist ${isActive('playlist', pl.id) ? 'is-active' : ''}" data-action="navigate" data-view="playlist" data-param="${A.esc(pl.id)}">
            <span class="nav-item-left">${A.icon('playlist', 16)}<span class="nav-item-label">${A.esc(pl.name)}</span></span>
            <span class="nav-item-count">${pl.trackIds.length}</span>
          </button>
        `).join('')}
      </div>

      <div class="sidebar-footer">
        <div class="sidebar-plan-card">
          <div>
            <div class="sidebar-plan-title">${S.isPremium() ? 'Cadence Premium' : 'Free Plan'}</div>
            <div class="sidebar-plan-sub">${A.esc(S.getQualityBadge())} • ${st.offlineMode ? 'Offline' : 'Online'}</div>
          </div>
          <button type="button" class="icon-btn" title="Settings" data-action="navigate" data-view="settings">${A.icon('settings', 16)}</button>
        </div>
      </div>
    `;
  }

  /* 2. Desktop Unified Apple Music Top Transport Bar */
  function renderTopbar() {
    const el = document.getElementById('desktop-topbar');
    if (!el) return;
    const st = S.state;
    const track = S.getTrack(st.currentTrackId) || D.TRACKS[0];
    const pct = st.duration > 0 ? Math.min(100, (st.currentTime / st.duration) * 100) : 0;
    const liked = track && st.likedTrackIds.includes(track.id);

    el.innerHTML = `
      <div class="topbar-left">
        <button type="button" class="transport-btn ${st.shuffle ? 'is-active' : ''}" title="${st.smartShuffle ? 'Smart Shuffle On' : 'Shuffle'}" data-action="toggle-shuffle">${A.icon('shuffle', 16)}</button>
        <button type="button" class="transport-btn" title="Previous" data-action="prev-track">${A.icon('prev', 17)}</button>
        <button type="button" class="transport-play-btn" title="${st.isPlaying ? 'Pause' : 'Play'}" data-action="toggle-play" aria-label="${st.isPlaying ? 'Pause' : 'Play'}">${A.icon(st.isPlaying ? 'pause' : 'play', 17)}</button>
        <button type="button" class="transport-btn" title="Next" data-action="next-track">${A.icon('next', 17)}</button>
        <button type="button" class="transport-btn ${st.repeat !== 'off' ? 'is-active' : ''}" title="Repeat: ${st.repeat}" data-action="cycle-repeat">
          ${A.icon('repeat', 16)}${st.repeat === 'one' ? '<span style="font-size:8px; font-weight:900; margin-left:-3px;">1</span>' : ''}
        </button>
      </div>

      <div class="lcd-pill">
        <div class="lcd-art" data-action="open-lyrics-theater" title="Open Full-Screen Lyrics &amp; Artwork">
          ${A.coverSvg(track.id, V.trackPalette(track))}
        </div>
        <div class="lcd-center">
          <div class="lcd-top-row">
            <span class="lcd-time-floating" data-role="cur-time">${S.formatTime(st.currentTime)}</span>
            <button type="button" class="lcd-text-btn" data-action="open-lyrics-theater">
              <div class="lcd-title">${A.esc(track.title)}</div>
              <div class="lcd-sub">${A.esc(V.trackArtistLabel(track))} — ${A.esc(V.trackAlbumLabel(track))}</div>
            </button>
            <span class="lcd-time-floating" data-role="dur-time">${S.formatTime(st.duration)}</span>
          </div>
          <div class="lcd-progress-row">
            <div class="lcd-progress-track" data-role="seek-bar" title="Seek">
              <div class="lcd-progress-fill" data-role="seek-fill" style="width:${pct.toFixed(2)}%;"></div>
            </div>
          </div>
        </div>
        <div class="lcd-actions">
          ${st.isCrossfading ? '<span class="badge badge-solid-accent" title="Crossfading decks">Crossfade</span>' : ''}
          <span class="badge badge-neutral" style="cursor:pointer;" title="Audio quality settings" data-action="navigate" data-view="settings">${A.esc(S.getQualityBadge())}</span>
          <button type="button" class="icon-btn ${liked ? 'is-liked' : ''}" style="width:28px; height:28px;" title="Like" data-action="toggle-like" data-id="${A.esc(track.id)}">${A.icon(liked ? 'heartFill' : 'heart', 14)}</button>
        </div>
      </div>

      <div class="topbar-right">
        <div class="volume-control">
          <button type="button" class="icon-btn" style="width:28px; height:28px;" title="${st.muted ? 'Unmute' : 'Mute'}" data-action="toggle-mute">${A.icon(st.muted || st.volume === 0 ? 'mute' : 'volume', 16)}</button>
          <input type="range" class="slider" min="0" max="1" step="0.01" value="${st.muted ? 0 : st.volume}" data-role="volume-slider" aria-label="Volume" />
        </div>
        <span class="topbar-divider"></span>
        <button type="button" class="icon-btn ${st.rightPanel === 'lyrics' ? 'is-active' : ''}" title="Synced Lyrics (Y)" data-action="toggle-panel" data-panel="lyrics">${A.icon('lyrics', 16)}</button>
        <button type="button" class="icon-btn ${st.rightPanel === 'queue' ? 'is-active' : ''}" title="Queue (Q)" data-action="toggle-panel" data-panel="queue">${A.icon('queue', 16)}</button>
        <button type="button" class="icon-btn ${st.rightPanel === 'friends' ? 'is-active' : ''}" title="Friend Activity" data-action="toggle-panel" data-panel="friends">${A.icon('friends', 16)}</button>
        <button type="button" class="icon-btn ${st.jamSession ? 'is-active' : ''}" title="Devices &amp; Connect" data-action="open-devices">${A.icon('device', 16)}</button>
        <button type="button" class="icon-btn" title="Toggle Light / Dark Theme" data-action="toggle-theme">${A.icon(st.theme === 'dark' ? 'sun' : 'moon', 16)}</button>
        <button type="button" class="icon-btn" title="Preview Mobile Version" data-action="set-preview" data-value="mobile">${A.icon('phone', 16)}</button>
      </div>
    `;
  }

  /* 3. Mobile Top Bar, Mini Player, Bottom Tab Bar */
  function renderMobileChrome() {
    const topEl = document.getElementById('mobile-topbar');
    const miniEl = document.getElementById('mobile-mini-player');
    const tabEl = document.getElementById('mobile-tabbar');
    const st = S.state;
    const track = S.getTrack(st.currentTrackId) || D.TRACKS[0];
    const pct = st.duration > 0 ? Math.min(100, (st.currentTime / st.duration) * 100) : 0;

    if (topEl) {
      topEl.innerHTML = `
        <button type="button" class="mobile-brand" data-action="navigate" data-view="home">
          <span class="sidebar-logo-mark" style="width:24px; height:24px;">
            <svg width="14" height="14" viewBox="0 0 24 24"><rect x="3" y="9" width="3" height="6" rx="1.5" fill="#fff"/><rect x="8.5" y="5" width="3" height="14" rx="1.5" fill="#fff"/><rect x="14" y="7.5" width="3" height="9" rx="1.5" fill="#fff"/><rect x="19.5" y="4" width="3" height="16" rx="1.5" fill="#fff"/></svg>
          </span>
          <span>Cadence</span>
        </button>
        <div class="mobile-topbar-actions">
          <button type="button" class="icon-btn" title="Devices" data-action="open-devices">${A.icon('device', 17)}</button>
          <button type="button" class="icon-btn" title="Theme" data-action="toggle-theme">${A.icon(st.theme === 'dark' ? 'sun' : 'moon', 17)}</button>
          <button type="button" class="icon-btn" title="Settings" data-action="navigate" data-view="settings">${A.icon('settings', 17)}</button>
        </div>
      `;
    }

    if (miniEl) {
      miniEl.hidden = false;
      miniEl.innerHTML = `
        <div class="mobile-mini-art" data-action="open-np-sheet">${A.coverSvg(track.id, V.trackPalette(track))}</div>
        <div class="mobile-mini-meta" data-action="open-np-sheet">
          <div class="mobile-mini-title">${A.esc(track.title)}</div>
          <div class="mobile-mini-sub">${A.esc(V.trackArtistLabel(track))} • ${st.isCrossfading ? 'Crossfading…' : A.esc(S.getQualityBadge())}</div>
        </div>
        <button type="button" class="icon-btn" data-action="toggle-play" aria-label="${st.isPlaying ? 'Pause' : 'Play'}">${A.icon(st.isPlaying ? 'pause' : 'play', 18)}</button>
        <button type="button" class="icon-btn" data-action="next-track" aria-label="Next">${A.icon('next', 17)}</button>
        <div class="mobile-mini-progress"><div class="mobile-mini-progress-fill" data-role="seek-fill" style="width:${pct.toFixed(2)}%;"></div></div>
      `;
    }

    if (tabEl) {
      const PA = global.CadencePoweramp;
      const isMob = PA && PA.isMobileLayout();
      const tabs = isMob
        ? [
            ['library', 'Library', 'library'],
            ['eq', 'Equalizer', 'eq'],
            ['search', 'Search', 'search'],
            ['settings', 'Settings', 'settings']
          ]
        : [
            ['home', 'Home', 'home'],
            ['browse', 'Browse', 'browse'],
            ['search', 'Search', 'search'],
            ['library', 'Library', 'library'],
            ['stats', 'Stats', 'stats']
          ];
      tabEl.innerHTML = tabs.map(([view, label, ic]) => `
        <button type="button" class="mob-tab ${st.view === view ? 'is-active' : ''}" data-action="navigate" data-view="${view}" aria-label="${label}">
          ${ic === 'eq' && PA ? PA.pIcon('viz', 20) : A.icon(ic, 20)}
          <span>${label}</span>
        </button>
      `).join('');
    }
  }

  /* 4. Status Banners (Free plan & Offline Mode) */
  function renderBanners() {
    const planEl = document.getElementById('plan-banner');
    const offEl = document.getElementById('offline-banner');
    const st = S.state;

    if (planEl) {
      if (!S.isPremium()) {
        planEl.hidden = false;
        planEl.innerHTML = `
          <span><strong>Free Plan Simulator:</strong> ${st.skipsRemaining} skips left • Max 160 kbps • Offline &amp; AI DJ locked</span>
          <button type="button" class="btn btn-primary btn-sm" data-action="set-plan" data-value="premium">Upgrade to Premium</button>
        `;
      } else {
        planEl.hidden = true;
      }
    }

    if (offEl) {
      if (st.offlineMode) {
        offEl.hidden = false;
        offEl.innerHTML = `
          <span><strong>Offline Mode Active</strong> — showing only downloaded &amp; local audio files.</span>
          <button type="button" class="btn btn-secondary btn-sm" data-action="toggle-offline">Go Online</button>
        `;
      } else {
        offEl.hidden = true;
      }
    }
  }

  /* 5. Right Side Panel (Synced Lyrics / Queue & History / Friend Activity) */
  function renderRightPanel() {
    const el = document.getElementById('right-panel');
    if (!el) return;
    const st = S.state;
    if (st.rightPanel === 'none') {
      el.hidden = true;
      return;
    }
    el.hidden = false;

    const track = S.getTrack(st.currentTrackId) || D.TRACKS[0];
    let body = '';

    if (st.rightPanel === 'lyrics') {
      const lines = track.lyrics || [{ time: 0, text: 'No synced lyrics available for this track.' }];
      let activeIdx = 0;
      for (let i = 0; i < lines.length; i++) {
        if (st.currentTime >= lines[i].time) activeIdx = i;
      }
      body = `
        <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:10px;">
          <span style="font-size:12px; color:var(--text-secondary); font-weight:600;">Click any line to seek</span>
          <div class="pill-row">
            <button type="button" class="filter-pill ${st.karaokeMode ? 'is-active' : ''}" style="height:26px; font-size:11px; padding:0 9px;" data-action="toggle-karaoke">Sing</button>
            <button type="button" class="icon-btn" style="width:26px; height:26px;" title="Expand Theater" data-action="open-lyrics-theater">${A.icon('expand', 14)}</button>
          </div>
        </div>
        <div class="lyrics-list" data-role="lyrics-list">
          ${lines.map((line, i) => `
            <button type="button" class="lyric-line ${i === activeIdx ? 'is-active' : (i < activeIdx ? 'is-past' : '')} ${st.karaokeMode ? 'is-karaoke' : ''}" data-lyric-idx="${i}" data-action="seek-to" data-time="${line.time}">
              ${A.esc(line.text)}
            </button>
          `).join('')}
        </div>
      `;
    } else if (st.rightPanel === 'queue') {
      const items = st.queue.map((id, idx) => ({ t: S.getTrack(id), idx })).filter((x) => x.t);
      const hist = st.history.slice(1, 7).map((id) => S.getTrack(id)).filter(Boolean);
      body = `
        <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:6px;">
          <span class="queue-section-label" style="margin:0;">Playing Queue (${items.length})</span>
          <button type="button" class="btn btn-ghost btn-sm" style="height:24px; font-size:11.5px;" data-action="clear-queue">Clear</button>
        </div>
        ${items.map(({ t, idx }) => `
          <div class="queue-item ${t.id === st.currentTrackId ? 'is-current' : ''}">
            <div class="queue-item-art" data-action="play-track" data-id="${A.esc(t.id)}">${A.coverSvg(t.id, V.trackPalette(t))}</div>
            <div class="queue-item-meta" data-action="play-track" data-id="${A.esc(t.id)}">
              <div class="queue-item-title">${A.esc(t.title)}</div>
              <div class="queue-item-sub">${A.esc(V.trackArtistLabel(t))}</div>
            </div>
            <div class="queue-item-controls">
              <button type="button" class="icon-btn" style="width:24px; height:24px;" data-action="queue-move" data-index="${idx}" data-dir="-1" ${idx === 0 ? 'disabled' : ''}>${A.icon('chevronUp', 13)}</button>
              <button type="button" class="icon-btn" style="width:24px; height:24px;" data-action="queue-move" data-index="${idx}" data-dir="1" ${idx === items.length - 1 ? 'disabled' : ''}>${A.icon('chevronDown', 13)}</button>
              <button type="button" class="icon-btn" style="width:24px; height:24px;" data-action="queue-remove" data-index="${idx}">${A.icon('close', 12)}</button>
            </div>
          </div>
        `).join('')}
        ${hist.length ? `
          <div class="queue-section-label">Recently Played</div>
          ${hist.map((t) => `
            <div class="queue-item">
              <div class="queue-item-art" data-action="play-track" data-id="${A.esc(t.id)}">${A.coverSvg(t.id, V.trackPalette(t))}</div>
              <div class="queue-item-meta" data-action="play-track" data-id="${A.esc(t.id)}">
                <div class="queue-item-title">${A.esc(t.title)}</div>
                <div class="queue-item-sub">${A.esc(V.trackArtistLabel(t))}</div>
              </div>
            </div>
          `).join('')}
        ` : ''}
      `;
    } else if (st.rightPanel === 'friends') {
      body = `
        <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:10px;">
          <span style="font-size:12px; color:var(--text-secondary); font-weight:600;">Friends listening now</span>
          <button type="button" class="btn btn-outline-accent btn-sm" style="height:26px; font-size:11px;" data-action="open-jam">${A.icon('jam', 12)} Jam</button>
        </div>
        ${D.FRIENDS.map((f) => {
          const ft = S.getTrack(f.trackId);
          return `
            <div class="friend-row">
              <div class="friend-avatar" style="background:${f.color};">${A.esc(f.initials)}</div>
              <div class="friend-meta">
                <div class="friend-name-row"><span class="friend-name">${A.esc(f.name)}</span><span class="friend-time">${A.esc(f.time)}</span></div>
                <button type="button" class="friend-song" style="text-align:left; cursor:pointer;" data-action="play-track" data-id="${A.esc(f.trackId)}">${A.esc(ft ? ft.title : '')}</button>
                <div class="friend-sub">${A.esc(ft ? V.trackArtistLabel(ft) : '')} • ${A.esc(f.context)}</div>
              </div>
            </div>
          `;
        }).join('')}
      `;
    }

    el.innerHTML = `
      <div class="right-panel-header">
        <div class="right-panel-tabs">
          <button type="button" class="rp-tab ${st.rightPanel === 'lyrics' ? 'is-active' : ''}" data-action="toggle-panel" data-panel="lyrics">Lyrics</button>
          <button type="button" class="rp-tab ${st.rightPanel === 'queue' ? 'is-active' : ''}" data-action="toggle-panel" data-panel="queue">Queue</button>
          <button type="button" class="rp-tab ${st.rightPanel === 'friends' ? 'is-active' : ''}" data-action="toggle-panel" data-panel="friends">Friends</button>
        </div>
        <button type="button" class="icon-btn" style="width:28px; height:28px;" title="Close panel" data-action="close-panel">${A.icon('close', 15)}</button>
      </div>
      <div class="right-panel-body">${body}</div>
    `;
  }

  /* 6. Mobile Full-Screen Now Playing Sheet (Poweramp v3 on mobile) */
  function renderNowPlayingSheet() {
    const el = document.getElementById('now-playing-sheet');
    if (!el) return;
    const st = S.state;
    if (!st.npSheetOpen) {
      el.hidden = true;
      return;
    }
    el.hidden = false;
    if (global.CadencePoweramp && global.CadencePoweramp.isMobileLayout()) {
      global.CadencePoweramp.renderNowPlaying();
      return;
    }
    const track = S.getTrack(st.currentTrackId) || D.TRACKS[0];
    const liked = st.likedTrackIds.includes(track.id);
    const lines = track.lyrics || [];
    let activeIdx = 0;
    for (let i = 0; i < lines.length; i++) {
      if (st.currentTime >= lines[i].time) activeIdx = i;
    }

    let tabBody = '';
    if (st.npSheetTab === 'lyrics') {
      tabBody = `
        <div class="lyrics-list" style="padding-top:6px;">
          ${lines.map((l, i) => `
            <button type="button" class="lyric-line ${i === activeIdx ? 'is-active' : (i < activeIdx ? 'is-past' : '')} ${st.karaokeMode ? 'is-karaoke' : ''}" data-lyric-idx="${i}" data-action="seek-to" data-time="${l.time}">${A.esc(l.text)}</button>
          `).join('')}
        </div>
      `;
    } else if (st.npSheetTab === 'queue') {
      tabBody = st.queue.map((id, idx) => {
        const t = S.getTrack(id);
        if (!t) return '';
        return `
          <div class="queue-item ${t.id === st.currentTrackId ? 'is-current' : ''}">
            <div class="queue-item-art" data-action="play-track" data-id="${A.esc(t.id)}">${A.coverSvg(t.id, V.trackPalette(t))}</div>
            <div class="queue-item-meta" data-action="play-track" data-id="${A.esc(t.id)}">
              <div class="queue-item-title">${A.esc(t.title)}</div>
              <div class="queue-item-sub">${A.esc(V.trackArtistLabel(t))}</div>
            </div>
            <button type="button" class="icon-btn" style="width:26px; height:26px;" data-action="queue-remove" data-index="${idx}">${A.icon('close', 13)}</button>
          </div>
        `;
      }).join('');
    } else {
      tabBody = `
        <div class="np-artwork-wrap">${A.coverSvg(track.id, V.trackPalette(track))}</div>
        <div class="np-title-row">
          <div style="min-width:0;">
            <div class="np-title">${A.esc(track.title)}</div>
            <div class="np-artist">${A.esc(V.trackArtistLabel(track))}</div>
          </div>
          <button type="button" class="icon-btn ${liked ? 'is-liked' : ''}" data-action="toggle-like" data-id="${A.esc(track.id)}" aria-label="${liked ? 'Unlike song' : 'Like song'}">${A.icon(liked ? 'heartFill' : 'heart', 22)}</button>
        </div>

        <div class="np-progress-block">
          <input type="range" class="slider slider-accent" style="width:100%;" min="0" max="${st.duration || 100}" step="0.5" value="${st.currentTime}" data-role="np-seek" aria-label="Seek" />
          <div class="np-time-row">
            <span data-role="cur-time">${S.formatTime(st.currentTime)}</span>
            <span class="badge badge-neutral">${A.esc(S.getQualityBadge())}</span>
            <span data-role="dur-time">${S.formatTime(st.duration)}</span>
          </div>
        </div>

        <div class="np-controls">
          <button type="button" class="icon-btn ${st.shuffle ? 'is-active' : ''}" data-action="toggle-shuffle" aria-label="Shuffle">${A.icon('shuffle', 20)}</button>
          <button type="button" class="icon-btn" data-action="prev-track" aria-label="Previous track">${A.icon('prev', 24)}</button>
          <button type="button" class="np-play-fab" data-action="toggle-play" aria-label="${st.isPlaying ? 'Pause' : 'Play'}">${A.icon(st.isPlaying ? 'pause' : 'play', 26)}</button>
          <button type="button" class="icon-btn" data-action="next-track" aria-label="Next track">${A.icon('next', 24)}</button>
          <button type="button" class="icon-btn ${st.repeat !== 'off' ? 'is-active' : ''}" data-action="cycle-repeat" aria-label="Repeat">${A.icon('repeat', 20)}</button>
        </div>
      `;
    }

    el.innerHTML = `
      <div class="np-sheet-handle"></div>
      <div class="np-sheet-header">
        <button type="button" class="icon-btn" data-action="close-np-sheet" aria-label="Close Now Playing">${A.icon('chevronDown', 20)}</button>
        <div style="font-size:12px; font-weight:700; text-transform:uppercase; letter-spacing:0.05em; color:var(--text-tertiary);">Now Playing</div>
        <button type="button" class="icon-btn" data-action="open-share" data-title="${A.esc(track.title)}" data-sub="${A.esc(V.trackArtistLabel(track))}" aria-label="Share">${A.icon('share', 18)}</button>
      </div>
      <div class="np-sheet-tabs">
        <button type="button" class="filter-pill ${st.npSheetTab === 'player' ? 'is-active' : ''}" style="height:28px; font-size:12px;" data-action="set-np-tab" data-value="player">Artwork</button>
        <button type="button" class="filter-pill ${st.npSheetTab === 'lyrics' ? 'is-active' : ''}" style="height:28px; font-size:12px;" data-action="set-np-tab" data-value="lyrics">Lyrics</button>
        <button type="button" class="filter-pill ${st.npSheetTab === 'queue' ? 'is-active' : ''}" style="height:28px; font-size:12px;" data-action="set-np-tab" data-value="queue">Up Next</button>
      </div>
      <div class="np-sheet-body">
        ${tabBody}
        <div class="np-bottom-bar">
          <button type="button" class="icon-btn" title="Devices" aria-label="Devices" data-action="open-devices">${A.icon('device', 19)}</button>
          <button type="button" class="icon-btn" title="Sleep Timer" aria-label="Sleep Timer" data-action="open-sleep">${A.icon('timer', 19)}</button>
          <button type="button" class="icon-btn" title="Equalizer &amp; Audio" aria-label="Equalizer and Audio Settings" data-action="open-eq-jump">${A.icon('eq', 19)}</button>
          <button type="button" class="icon-btn" title="Download" aria-label="Download offline" data-action="toggle-download" data-id="${A.esc(track.id)}">${A.icon(st.downloadedTrackIds.includes(track.id) ? 'check' : 'download', 19)}</button>
        </div>
      </div>
    `;
  }

  /* 7. Desktop Full-Screen Lyrics Theater */
  function renderLyricsTheater() {
    const el = document.getElementById('lyrics-theater');
    if (!el) return;
    const st = S.state;
    if (!st.lyricsTheaterOpen) {
      el.hidden = true;
      return;
    }
    el.hidden = false;
    const track = S.getTrack(st.currentTrackId) || D.TRACKS[0];
    const lines = track.lyrics || [{ time: 0, text: 'No synced lyrics for this track.' }];
    let activeIdx = 0;
    for (let i = 0; i < lines.length; i++) {
      if (st.currentTime >= lines[i].time) activeIdx = i;
    }

    el.innerHTML = `
      <div class="theater-topbar">
        <div style="display:flex; align-items:center; gap:10px;">
          <span class="badge badge-solid-accent">${A.esc(S.getQualityBadge())}</span>
          <span style="font-size:13px; color:#A1A1AA;">Synced Lyrics Theater</span>
        </div>
        <div class="pill-row">
          <button type="button" class="btn btn-sm ${st.karaokeMode ? 'btn-primary' : 'btn-secondary'}" style="${st.karaokeMode ? '' : 'background:#24242C; color:#fff; border-color:#363642;'}" data-action="toggle-karaoke">Sing Mode</button>
          <button type="button" class="icon-btn" style="color:#fff;" data-action="close-lyrics-theater">${A.icon('close', 20)}</button>
        </div>
      </div>
      <div class="theater-body">
        <div class="theater-art-col">
          <div class="theater-art">${A.coverSvg(track.id, V.trackPalette(track))}</div>
          <div style="font-size:24px; font-weight:800; letter-spacing:-0.02em;">${A.esc(track.title)}</div>
          <div style="font-size:16px; color:#A1A1AA; margin-top:4px;">${A.esc(V.trackArtistLabel(track))}</div>
          <div style="width:100%; max-width:320px; margin-top:18px;">
            <input type="range" class="slider slider-accent" style="width:100%;" min="0" max="${st.duration || 100}" step="0.5" value="${st.currentTime}" data-role="np-seek" />
            <div class="np-time-row" style="color:#8F8F9B;">
              <span data-role="cur-time">${S.formatTime(st.currentTime)}</span>
              <span data-role="dur-time">${S.formatTime(st.duration)}</span>
            </div>
          </div>
          <div class="pill-row" style="margin-top:16px; gap:16px;">
            <button type="button" class="icon-btn" style="color:#fff;" data-action="prev-track">${A.icon('prev', 22)}</button>
            <button type="button" class="np-play-fab" style="background:#FA243C; color:#fff; width:56px; height:56px;" data-action="toggle-play">${A.icon(st.isPlaying ? 'pause' : 'play', 22)}</button>
            <button type="button" class="icon-btn" style="color:#fff;" data-action="next-track">${A.icon('next', 22)}</button>
          </div>
        </div>
        <div class="theater-lyrics-scroll">
          ${lines.map((l, i) => `
            <button type="button" class="theater-lyric-line ${i === activeIdx ? 'is-active' : ''} ${st.karaokeMode ? 'is-karaoke' : ''}" data-lyric-idx="${i}" data-action="seek-to" data-time="${l.time}">
              ${A.esc(l.text)}
            </button>
          `).join('')}
        </div>
      </div>
    `;
  }

  /* 8. Modals */
  function renderModal() {
    const el = document.getElementById('modal-root');
    if (!el) return;
    const st = S.state;
    if (!st.modal) {
      el.hidden = true;
      return;
    }
    el.hidden = false;
    const { type, payload } = st.modal;
    let title = '';
    let body = '';
    let footer = '';

    if (type === 'create-playlist' || type === 'edit-playlist') {
      const editing = type === 'edit-playlist' ? st.userPlaylists.find((p) => p.id === payload.id) : null;
      title = editing ? 'Edit Playlist' : 'New Playlist';
      body = `
        <form id="playlist-form" data-edit-id="${editing ? A.esc(editing.id) : ''}">
          <div style="margin-bottom:14px;">
            <label style="display:block; font-size:12px; font-weight:700; margin-bottom:6px;">Playlist Name</label>
            <input name="name" class="input" required placeholder="e.g. Morning Espresso" value="${editing ? A.esc(editing.name) : ''}" />
          </div>
          <div style="margin-bottom:14px;">
            <label style="display:block; font-size:12px; font-weight:700; margin-bottom:6px;">Description</label>
            <textarea name="description" class="textarea" placeholder="Add an optional description...">${editing ? A.esc(editing.description) : ''}</textarea>
          </div>
          <label style="display:flex; align-items:center; justify-content:space-between; padding:10px 12px; background:var(--bg-surface-alt); border-radius:10px; cursor:pointer;">
            <div>
              <div style="font-size:13.5px; font-weight:600;">Collaborative Playlist</div>
              <div style="font-size:12px; color:var(--text-secondary);">Let friends add and reorder songs with an invite link.</div>
            </div>
            <span class="switch">
              <input type="checkbox" name="collaborative" ${editing && editing.collaborative ? 'checked' : ''} />
              <span class="switch-track"></span>
            </span>
          </label>
        </form>
      `;
      footer = `
        <button type="button" class="btn btn-secondary" data-action="close-modal">Cancel</button>
        <button type="submit" form="playlist-form" class="btn btn-primary">${editing ? 'Save Changes' : 'Create Playlist'}</button>
      `;
    } else if (type === 'add-playlist') {
      const track = S.getTrack(payload.trackId);
      title = 'Add to Playlist';
      body = `
        <p style="margin:0 0 12px; color:var(--text-secondary); font-size:13px;">Choose a playlist for <strong>${A.esc(track ? track.title : '')}</strong>:</p>
        ${st.userPlaylists.map((pl) => `
          <button type="button" class="device-row" data-action="confirm-add-pl" data-playlist="${A.esc(pl.id)}" data-track="${A.esc(payload.trackId)}">
            <div>
              <div style="font-weight:700;">${A.esc(pl.name)}</div>
              <div style="font-size:12px; color:var(--text-secondary);">${pl.trackIds.length} songs${pl.collaborative ? ' • Collab' : ''}</div>
            </div>
            ${A.icon('plus', 16)}
          </button>
        `).join('')}
        <button type="button" class="btn btn-outline-accent" style="width:100%; margin-top:8px;" data-action="open-create-playlist">${A.icon('plus', 14)} Create New Playlist</button>
      `;
    } else if (type === 'devices') {
      title = 'Connect to a Device';
      body = `
        <div style="margin-bottom:14px;">
          ${D.DEVICES.map((d) => `
            <button type="button" class="device-row ${st.activeDeviceId === d.id ? 'is-active' : ''}" data-action="select-device" data-id="${A.esc(d.id)}">
              <div style="display:flex; align-items:center; gap:11px;">
                <span style="color:${st.activeDeviceId === d.id ? 'var(--accent)' : 'var(--text-secondary)'};">${A.icon(d.icon, 20)}</span>
                <div>
                  <div style="font-weight:700;">${A.esc(d.name)}</div>
                  <div style="font-size:12px; color:var(--text-secondary);">${A.esc(d.type)} • ${A.esc(d.detail)}</div>
                </div>
              </div>
              ${st.activeDeviceId === d.id ? '<span class="badge badge-solid-accent">Active</span>' : ''}
            </button>
          `).join('')}
        </div>
        <div class="panel-muted" style="padding:14px;">
          <div style="font-weight:700; margin-bottom:4px;">Listen Together (Jam)</div>
          <div style="font-size:12.5px; color:var(--text-secondary); margin-bottom:10px;">Listen in sync with friends on PC or mobile with a shared queue.</div>
          <button type="button" class="btn btn-primary btn-sm" data-action="open-jam">${A.icon('jam', 14)} ${st.jamSession ? 'Manage Active Jam' : 'Start a Jam'}</button>
        </div>
      `;
    } else if (type === 'jam') {
      title = 'Listen Together — Jam Session';
      if (st.jamSession) {
        body = `
          <div class="panel-muted" style="text-align:center; margin-bottom:14px;">
            <div style="font-size:11px; font-weight:700; text-transform:uppercase; color:var(--text-tertiary); letter-spacing:0.06em;">Session Code</div>
            <div style="font-size:28px; font-weight:800; letter-spacing:0.08em; margin:4px 0; color:var(--accent-text);">${A.esc(st.jamSession.code)}</div>
            <div style="font-size:12px; color:var(--text-secondary);">Friends can join from PC or Mobile using this code.</div>
          </div>
          <div style="font-size:12px; font-weight:700; margin-bottom:8px;">Listening Now (${st.jamSession.participants.length})</div>
          ${st.jamSession.participants.map((p) => `
            <div style="display:flex; align-items:center; gap:10px; padding:8px 0; border-bottom:1px solid var(--border-subtle);">
              <div class="friend-avatar" style="width:30px; height:30px; font-size:11px; background:${p.color};">${A.esc(p.initials)}</div>
              <span style="font-weight:600;">${A.esc(p.name)}</span>
            </div>
          `).join('')}
        `;
        footer = `
          <button type="button" class="btn btn-secondary" data-action="copy-text" data-text="Join my Cadence Jam: ${A.esc(st.jamSession.code)}">Copy Invite</button>
          <button type="button" class="btn btn-primary" data-action="end-jam">End Jam</button>
        `;
      } else {
        body = `<p style="margin:0; color:var(--text-secondary); font-size:14px; line-height:1.5;">Start a live group listening session. Everyone in your Jam hears the exact same song in sync and can add tracks to the queue together.</p>`;
        footer = `
          <button type="button" class="btn btn-secondary" data-action="close-modal">Cancel</button>
          <button type="button" class="btn btn-primary" data-action="start-jam">${A.icon('jam', 15)} Start Jam</button>
        `;
      }
    } else if (type === 'sleep') {
      title = 'Sleep Timer';
      const opts = [
        { label: 'Off', min: 0, end: false },
        { label: '5 minutes', min: 5, end: false },
        { label: '15 minutes', min: 15, end: false },
        { label: '30 minutes', min: 30, end: false },
        { label: '45 minutes', min: 45, end: false },
        { label: '60 minutes', min: 60, end: false },
        { label: 'End of current track', min: 0, end: true }
      ];
      body = opts.map((o) => {
        const active = (o.end && st.sleepAtTrackEnd) || (!o.end && !st.sleepAtTrackEnd && st.sleepTimerMinutes === o.min);
        return `<button type="button" class="device-row ${active ? 'is-active' : ''}" data-action="set-sleep" data-min="${o.min}" data-end="${o.end ? '1' : '0'}"><span style="font-weight:600;">${o.label}</span>${active ? A.icon('check', 16) : ''}</button>`;
      }).join('');
    } else if (type === 'share') {
      title = 'Share';
      const linkText = `${payload.title} — ${payload.sub} on Cadence Music`;
      body = `
        <div class="panel-muted" style="margin-bottom:14px;">
          <div style="font-size:16px; font-weight:700;">${A.esc(payload.title)}</div>
          <div style="font-size:13px; color:var(--text-secondary); margin-top:2px;">${A.esc(payload.sub)}</div>
        </div>
        <button type="button" class="btn btn-primary" style="width:100%;" data-action="copy-text" data-text="${A.esc(linkText)}">Copy Share Link</button>
      `;
    } else if (type === 'shortcuts') {
      title = 'Keyboard Shortcuts';
      const pairs = [
        ['Space', 'Play / Pause'],
        ['Ctrl / Cmd + K', 'Open Quick Search Palette'],
        ['← / →', 'Seek back / forward 10s'],
        ['Shift + ← / →', 'Previous / Next track'],
        ['M', 'Mute / Unmute'],
        ['L', 'Like / Unlike current song'],
        ['Y', 'Toggle Synced Lyrics panel'],
        ['Q', 'Toggle Play Queue panel'],
        ['Esc', 'Close modals or full-screen views']
      ];
      body = pairs.map(([k, v]) => `
        <div style="display:flex; align-items:center; justify-content:space-between; padding:8px 0; border-bottom:1px solid var(--border-subtle);">
          <span style="color:var(--text-secondary); font-size:13.5px;">${v}</span>
          <kbd class="kbd-hint" style="font-size:11.5px; padding:3px 7px;">${k}</kbd>
        </div>
      `).join('');
    } else if (type === 'queue-manager') {
      const currentItems = st.queue.map((id, idx) => ({ t: S.getTrack(id), idx })).filter((x) => x.t);
      const addable = S.allTracks().filter((t) => !st.queue.includes(t.id));
      title = `Play Queue (${currentItems.length})`;
      body = `
        <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:10px;">
          <span style="font-size:12px; font-weight:700; color:var(--text-tertiary); text-transform:uppercase; letter-spacing:0.05em;">Up Next — Reorder</span>
          <button type="button" class="btn btn-ghost btn-sm" style="color:var(--accent-text);" data-action="clear-queue">Clear Queue</button>
        </div>
        ${currentItems.length ? currentItems.map(({ t, idx }) => `
          <div class="queue-item ${t.id === st.currentTrackId ? 'is-current' : ''}">
            <div class="queue-item-art" data-action="play-track" data-id="${A.esc(t.id)}">${A.coverSvg(t.id, V.trackPalette(t))}</div>
            <div class="queue-item-meta" data-action="play-track" data-id="${A.esc(t.id)}">
              <div class="queue-item-title">${A.esc(t.title)}</div>
              <div class="queue-item-sub">${A.esc(V.trackArtistLabel(t))}</div>
            </div>
            <div class="queue-item-controls">
              <button type="button" class="icon-btn" style="width:26px; height:26px;" title="Move up" data-action="qm-move" data-index="${idx}" data-dir="-1" ${idx === 0 ? 'disabled' : ''}>${A.icon('chevronUp', 14)}</button>
              <button type="button" class="icon-btn" style="width:26px; height:26px;" title="Move down" data-action="qm-move" data-index="${idx}" data-dir="1" ${idx === currentItems.length - 1 ? 'disabled' : ''}>${A.icon('chevronDown', 14)}</button>
              <button type="button" class="icon-btn" style="width:26px; height:26px;" title="Remove" data-action="qm-remove" data-index="${idx}">${A.icon('close', 13)}</button>
            </div>
          </div>
        `).join('') : '<div style="font-size:13px; color:var(--text-secondary); padding:10px 0;">Queue is empty. Add songs below.</div>'}

        <div style="font-size:12px; font-weight:700; color:var(--text-tertiary); text-transform:uppercase; letter-spacing:0.05em; margin:16px 0 8px;">Add Songs to Queue</div>
        ${addable.length ? addable.slice(0, 12).map((t) => `
          <div class="queue-item">
            <div class="queue-item-art">${A.coverSvg(t.id, V.trackPalette(t))}</div>
            <div class="queue-item-meta">
              <div class="queue-item-title">${A.esc(t.title)}</div>
              <div class="queue-item-sub">${A.esc(V.trackArtistLabel(t))}</div>
            </div>
            <div class="queue-item-controls" style="gap:4px;">
              <button type="button" class="btn btn-secondary btn-sm" style="height:26px; padding:0 8px; font-size:11px;" data-action="qm-add" data-id="${A.esc(t.id)}" data-next="1">Next</button>
              <button type="button" class="btn btn-primary btn-sm" style="height:26px; padding:0 8px; font-size:11px;" data-action="qm-add" data-id="${A.esc(t.id)}" data-next="0">+ Add</button>
            </div>
          </div>
        `).join('') : '<div style="font-size:12.5px; color:var(--text-secondary);">All library songs are already in the queue.</div>'}
      `;
    } else if (type === 'signal-chain') {
      const d = global.CadenceAudio.getDiagnostics();
      title = 'Audio Info & Signal Chain';
      const steps = [
        ['Decoder', d.decoder],
        ['Sample Rate & Bit Depth', `${d.sampleRate} • ${d.bitDepth}`],
        ['DSP Processing Chain', d.dspNodes],
        ['Fade Lengths', d.fades],
        ['Gapless Playback', d.gapless],
        ['Crossfade', d.crossfade],
        ['Output Device', `${S.getDevice(st.activeDeviceId).name} (Latency: ${d.latency})`],
        ['Engine State', d.state.toUpperCase()]
      ];
      body = steps.map(([k, v]) => `
        <div style="padding:10px 0; border-bottom:1px solid var(--border-subtle);">
          <div style="font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:0.06em; color:var(--accent-text); margin-bottom:2px;">${k}</div>
          <div style="font-size:13px; color:var(--text-primary); line-height:1.4;">${A.esc(v)}</div>
        </div>
      `).join('');
    } else if (type === 'premium') {
      title = 'Cadence Premium';
      body = `
        <div style="text-align:center; padding:6px 0 12px;">
          <div class="badge badge-solid-accent" style="margin-bottom:10px;">Unlock Everything</div>
          <h3 style="margin:0 0 8px; font-size:20px;">Full Premium Experience</h3>
          <p style="margin:0; color:var(--text-secondary); font-size:13.5px; line-height:1.5;">${A.esc(payload.reason || 'Enjoy Lossless FLAC 24-bit/192 kHz, Dolby Atmos, AI DJ, Smart Shuffle, Offline Downloads, Jam Sessions, and unlimited skips.')}</p>
        </div>
      `;
      footer = `
        <button type="button" class="btn btn-secondary" data-action="close-modal">Stay on Free</button>
        <button type="button" class="btn btn-primary" data-action="set-plan" data-value="premium">Activate Premium (Free Sim)</button>
      `;
    }

    el.innerHTML = `
      <div class="modal-card" role="document">
        <div class="modal-header">
          <h2 class="modal-title">${title}</h2>
          <button type="button" class="icon-btn" data-action="close-modal" aria-label="Close">${A.icon('close', 17)}</button>
        </div>
        <div class="modal-body">${body}</div>
        ${footer ? `<div class="modal-footer">${footer}</div>` : ''}
      </div>
    `;
  }

  /* 9. Command Palette (Ctrl+K) */
  function renderCommandPalette() {
    const el = document.getElementById('command-palette');
    if (!el) return;
    const st = S.state;
    if (!st.cmdPaletteOpen) {
      el.hidden = true;
      return;
    }
    el.hidden = false;
    el.innerHTML = `
      <div class="cmd-card">
        <div class="cmd-input-row">
          ${A.icon('search', 18)}
          <input id="cmd-input" class="cmd-input" type="text" placeholder="Search songs, artists, playlists, or actions..." autocomplete="off" />
          <button type="button" class="kbd-hint" data-action="close-cmd">Esc</button>
        </div>
        <div id="cmd-results" class="cmd-results"></div>
      </div>
    `;
    renderCmdResults('');
    setTimeout(() => {
      const inp = document.getElementById('cmd-input');
      if (inp) inp.focus();
    }, 20);
  }

  function renderCmdResults(query) {
    const box = document.getElementById('cmd-results');
    if (!box) return;
    const q = (query || '').trim().toLowerCase();
    const tracks = S.allTracks().filter((t) => !q || t.title.toLowerCase().includes(q) || V.trackArtistLabel(t).toLowerCase().includes(q)).slice(0, 5);
    const playlists = S.allPlaylists().filter((p) => !q || p.name.toLowerCase().includes(q)).slice(0, 3);
    const actions = [
      { label: 'Launch AI DJ', icon: 'spark', act: 'start-ai-dj' },
      { label: 'Toggle Light / Dark Theme', icon: 'sun', act: 'toggle-theme' },
      { label: 'Switch PC / Mobile Preview', icon: 'phone', act: 'toggle-preview' },
      { label: 'Import Local Audio Files', icon: 'upload', act: 'trigger-import' },
      { label: 'Open Equalizer & Settings', icon: 'eq', act: 'nav-settings' }
    ].filter((a) => !q || a.label.toLowerCase().includes(q));

    box.innerHTML = `
      ${tracks.map((t) => `
        <button type="button" class="cmd-item" data-action="cmd-play" data-id="${A.esc(t.id)}">
          <div style="width:32px; height:32px; border-radius:6px; overflow:hidden; flex-shrink:0;">${A.coverSvg(t.id, V.trackPalette(t))}</div>
          <div style="flex:1; min-width:0;">
            <div style="font-size:13.5px; font-weight:600; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${A.esc(t.title)}</div>
            <div style="font-size:11.5px; color:var(--text-secondary);">Song • ${A.esc(V.trackArtistLabel(t))}</div>
          </div>
          ${A.icon('play', 14)}
        </button>
      `).join('')}
      ${playlists.map((p) => `
        <button type="button" class="cmd-item" data-action="cmd-nav" data-view="playlist" data-param="${A.esc(p.id)}">
          <div style="width:32px; height:32px; border-radius:6px; overflow:hidden; flex-shrink:0;">${A.coverSvg(p.id, p.palette)}</div>
          <div style="flex:1; min-width:0;">
            <div style="font-size:13.5px; font-weight:600;">${A.esc(p.name)}</div>
            <div style="font-size:11.5px; color:var(--text-secondary);">Playlist • ${p.trackIds.length} songs</div>
          </div>
        </button>
      `).join('')}
      ${actions.map((a) => `
        <button type="button" class="cmd-item" data-action="cmd-quick" data-quick="${a.act}">
          <span style="width:32px; height:32px; border-radius:6px; background:var(--bg-surface-alt); display:flex; align-items:center; justify-content:center; color:var(--accent);">${A.icon(a.icon, 16)}</span>
          <span style="font-size:13.5px; font-weight:600;">${A.esc(a.label)}</span>
        </button>
      `).join('')}
    `;
  }

  /* Lightweight Live Progress & Lyric Highlight Updater (avoids full DOM re-render 5x/sec) */
  function updateTimeUI() {
    const st = S.state;
    const pct = st.duration > 0 ? Math.min(100, (st.currentTime / st.duration) * 100) : 0;
    document.querySelectorAll('[data-role="seek-fill"]').forEach((n) => {
      n.style.width = `${pct.toFixed(2)}%`;
    });
    document.querySelectorAll('[data-role="cur-time"]').forEach((n) => {
      n.textContent = S.formatTime(st.currentTime);
    });
    document.querySelectorAll('[data-role="dur-time"]').forEach((n) => {
      n.textContent = S.formatTime(st.duration);
    });
    document.querySelectorAll('[data-role="np-seek"]').forEach((n) => {
      if (document.activeElement !== n) {
        n.max = st.duration || 100;
        n.value = st.currentTime;
      }
    });

    // Update Poweramp Waveseek bars smoothly if open
    if (global.CadencePoweramp) global.CadencePoweramp.updateWaveseekUI();

    // Update active synced lyric line smoothly
    const track = S.getTrack(st.currentTrackId);
    if (track && track.lyrics && track.lyrics.length) {
      let activeIdx = 0;
      for (let i = 0; i < track.lyrics.length; i++) {
        if (st.currentTime >= track.lyrics[i].time) activeIdx = i;
      }
      document.querySelectorAll('[data-lyric-idx]').forEach((node) => {
        const i = Number(node.getAttribute('data-lyric-idx'));
        node.classList.toggle('is-active', i === activeIdx);
        node.classList.toggle('is-past', i < activeIdx);
      });
    }
  }

  global.CadenceChrome = {
    renderSidebar,
    renderTopbar,
    renderMobileChrome,
    renderBanners,
    renderRightPanel,
    renderNowPlayingSheet,
    renderLyricsTheater,
    renderModal,
    renderCommandPalette,
    renderCmdResults,
    updateTimeUI
  };
})(window);
