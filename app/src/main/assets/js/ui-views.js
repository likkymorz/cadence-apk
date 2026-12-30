/* ==========================================================================
   Cadence Views Renderer — Apple Music Editorial + Full Spotify Features
   ========================================================================== */
(function (global) {
  'use strict';

  const D = global.CadenceData;
  const A = global.CadenceArt;
  const S = global.CadenceState;

  function trackPalette(track) {
    if (track.palette) return track.palette;
    const alb = track.albumId ? S.getAlbum(track.albumId) : null;
    return alb ? alb.palette : { bg: '#1C1C22', a1: '#FA243C', a2: '#F4F4F6', style: 0 };
  }

  function trackArtistLabel(track) {
    if (track.artistName) return track.artistName;
    const art = S.getArtist(track.artistId);
    return art ? art.name : 'Unknown Artist';
  }

  function trackAlbumLabel(track) {
    if (track.albumTitle) return track.albumTitle;
    const alb = S.getAlbum(track.albumId);
    return alb ? alb.title : 'Single';
  }

  function eqBarsHtml(isPlaying) {
    return `<span class="eq-bars ${isPlaying ? 'is-animating' : ''}" aria-hidden="true"><span></span><span></span><span></span></span>`;
  }

  function renderTrackTable(tracks, opts) {
    const o = opts || {};
    const st = S.state;
    if (!tracks.length) {
      return `<div class="empty-state"><h3>${A.esc(o.emptyTitle || 'No tracks here yet')}</h3><p>${A.esc(o.emptyDesc || 'Add songs from Browse or import your own audio files.')}</p></div>`;
    }
    const queueIds = tracks.map((t) => t.id);
    const rows = tracks.map((t, idx) => {
      const isCurrent = st.currentTrackId === t.id;
      const liked = st.likedTrackIds.includes(t.id);
      const downloaded = st.downloadedTrackIds.includes(t.id);
      const artistName = trackArtistLabel(t);
      const albumName = trackAlbumLabel(t);
      const unavailable = st.offlineMode && !t.isLocal && !downloaded;
      return `
        <tr class="track-row ${isCurrent ? 'is-playing' : ''}" data-track-id="${A.esc(t.id)}" style="${unavailable ? 'opacity:0.45;' : ''}">
          <td class="track-num-cell">
            <span class="row-num-text">${idx + 1}</span>
            <button type="button" class="track-row-play-btn row-play-icon" data-action="play-track" data-id="${A.esc(t.id)}" data-queue="${A.esc(queueIds.join(','))}" aria-label="${isCurrent && st.isPlaying ? 'Pause' : 'Play'} ${A.esc(t.title)}">
              ${isCurrent && st.isPlaying ? eqBarsHtml(true) : A.icon(isCurrent ? 'pause' : 'play', 14)}
            </button>
          </td>
          <td>
            <div class="track-main">
              <div class="track-art" data-action="play-track" data-id="${A.esc(t.id)}" data-queue="${A.esc(queueIds.join(','))}" style="cursor:pointer;">
                ${A.coverSvg(t.id, trackPalette(t))}
              </div>
              <div class="track-meta">
                <div class="track-title-line">
                  <button type="button" class="track-title" data-action="play-track" data-id="${A.esc(t.id)}" data-queue="${A.esc(queueIds.join(','))}" style="text-align:left;">${A.esc(t.title)}</button>
                  ${t.explicit ? '<span class="badge-explicit" title="Explicit">E</span>' : ''}
                  ${t.isLocal ? '<span class="badge badge-blue">Local</span>' : ''}
                  ${downloaded && !t.isLocal ? '<span class="badge badge-green" title="Downloaded offline">Offline</span>' : ''}
                </div>
                <div class="track-artist">
                  ${t.artistId
                    ? `<button type="button" class="track-artist-link" data-action="navigate" data-view="artist" data-param="${A.esc(t.artistId)}">${A.esc(artistName)}</button>`
                    : A.esc(artistName)}
                </div>
              </div>
            </div>
          </td>
          <td class="track-album-cell">
            ${t.albumId
              ? `<button type="button" class="track-artist-link" data-action="navigate" data-view="album" data-param="${A.esc(t.albumId)}">${A.esc(albumName)}</button>`
              : A.esc(albumName)}
          </td>
          <td class="track-plays-cell">${A.esc(t.plays || '')}</td>
          <td class="track-dur-cell">${S.formatTime(t.duration)}</td>
          <td class="track-actions-cell">
            <div class="track-actions-inner">
              ${o.playlistId ? `
                <button type="button" class="icon-btn" title="Move up" data-action="pl-move" data-playlist="${A.esc(o.playlistId)}" data-index="${idx}" data-dir="-1" ${idx === 0 ? 'disabled' : ''}>${A.icon('chevronUp', 14)}</button>
                <button type="button" class="icon-btn" title="Move down" data-action="pl-move" data-playlist="${A.esc(o.playlistId)}" data-index="${idx}" data-dir="1" ${idx === tracks.length - 1 ? 'disabled' : ''}>${A.icon('chevronDown', 14)}</button>
              ` : ''}
              <button type="button" class="icon-btn ${liked ? 'is-liked' : ''}" title="${liked ? 'Unlike' : 'Like'}" data-action="toggle-like" data-id="${A.esc(t.id)}">${A.icon(liked ? 'heartFill' : 'heart', 15)}</button>
              <button type="button" class="icon-btn" title="${downloaded ? 'Downloaded' : 'Download offline'}" data-action="toggle-download" data-id="${A.esc(t.id)}" style="${downloaded ? 'color:var(--green);' : ''}">${A.icon(downloaded ? 'check' : 'download', 15)}</button>
              <button type="button" class="icon-btn" title="Add to playlist" data-action="open-add-playlist" data-id="${A.esc(t.id)}">${A.icon('plus', 15)}</button>
              <button type="button" class="icon-btn" title="Play next" data-action="queue-next" data-id="${A.esc(t.id)}">${A.icon('queue', 15)}</button>
              ${o.playlistId ? `<button type="button" class="icon-btn" title="Remove from playlist" data-action="pl-remove" data-playlist="${A.esc(o.playlistId)}" data-index="${idx}">${A.icon('trash', 14)}</button>` : ''}
            </div>
          </td>
        </tr>
      `;
    }).join('');

    return `
      <table class="track-table">
        <thead>
          <tr>
            <th class="col-num">#</th>
            <th>Title</th>
            <th class="col-album">Album</th>
            <th class="col-plays">Plays</th>
            <th class="col-dur">Time</th>
            <th class="col-actions">Actions</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    `;
  }

  function playlistCardHtml(pl) {
    return `
      <div class="media-card" data-action="navigate" data-view="playlist" data-param="${A.esc(pl.id)}">
        <div class="media-card-art">
          ${A.coverSvg(pl.id, pl.palette)}
          <button type="button" class="card-play-fab" data-action="play-playlist" data-id="${A.esc(pl.id)}" aria-label="Play ${A.esc(pl.name)}">
            ${A.icon('play', 16)}
          </button>
        </div>
        <div class="media-card-title">${A.esc(pl.name)}</div>
        <div class="media-card-sub">${A.esc(pl.owner)}${pl.collaborative ? ' • Collab' : ''}</div>
      </div>
    `;
  }

  function albumCardHtml(alb) {
    const artist = S.getArtist(alb.artistId);
    return `
      <div class="media-card" data-action="navigate" data-view="album" data-param="${A.esc(alb.id)}">
        <div class="media-card-art">
          ${A.coverSvg(alb.id, alb.palette)}
          <button type="button" class="card-play-fab" data-action="play-album" data-id="${A.esc(alb.id)}" aria-label="Play ${A.esc(alb.title)}">
            ${A.icon('play', 16)}
          </button>
        </div>
        <div class="media-card-title">${A.esc(alb.title)}</div>
        <div class="media-card-sub">${A.esc(artist ? artist.name : '')} • ${alb.year}</div>
      </div>
    `;
  }

  function artistCardHtml(art) {
    return `
      <div class="media-card" data-action="navigate" data-view="artist" data-param="${A.esc(art.id)}" style="text-align:center;">
        <div class="media-card-art is-round">
          ${A.coverSvg(art.id, art.palette)}
        </div>
        <div class="media-card-title">${A.esc(art.name)}</div>
        <div class="media-card-sub">${A.esc(art.genre)}</div>
      </div>
    `;
  }

  /* 1. HOME (Listen Now) */
  function viewHome() {
    const st = S.state;
    const hour = new Date().getHours();
    const greeting = hour < 12 ? 'Good Morning' : (hour < 18 ? 'Good Afternoon' : 'Good Evening');
    const quickTracks = D.TRACKS.slice(0, 6);
    const madeForYou = D.CURATED_PLAYLISTS.slice(1, 6);
    const recent = st.history.map((id) => S.getTrack(id)).filter(Boolean).slice(0, 5);

    return `
      <div class="page-header">
        <div>
          <h1 class="page-title">${greeting}</h1>
          <p class="page-subtitle">Curated in Lossless Audio • Solid Classic Interface</p>
        </div>
        <div class="pill-row">
          <button type="button" class="btn btn-primary btn-pill" data-action="start-ai-dj">
            ${A.icon('spark', 15)} Launch AI DJ
          </button>
          <button type="button" class="btn btn-secondary btn-pill" data-action="open-jam">
            ${A.icon('jam', 15)} Start Jam
          </button>
        </div>
      </div>

      <section class="section">
        <div class="hero-grid">
          <div class="hero-card" data-action="navigate" data-view="playlist" data-param="pl-today-hits">
            <div class="hero-card-eyebrow">Editorial Premiere</div>
            <h2 class="hero-card-title">Today’s Editorial Hits</h2>
            <p class="hero-card-sub">Cadence Music • Lossless &amp; Spatial Audio</p>
            <div class="hero-card-visual">
              ${A.coverSvg('hero-1', { bg: '#FA243C', a1: '#18181B', a2: '#FFFFFF', style: 0, wide: true, label: 'TODAY’S HITS', sub: 'New singles & defining cuts' })}
              <div class="hero-card-footer">
                <p>Clara Beaumont leads this week with “Electric Boulevard” plus new music from Mila Navarro.</p>
                <button type="button" class="hero-play-circle" data-action="play-playlist" data-id="pl-today-hits" aria-label="Play Today's Editorial Hits">${A.icon('play', 16)}</button>
              </div>
            </div>
          </div>

          <div class="hero-card" data-action="navigate" data-view="playlist" data-param="pl-discover-weekly">
            <div class="hero-card-eyebrow">Made For You</div>
            <h2 class="hero-card-title">Discover Weekly</h2>
            <p class="hero-card-sub">Refreshed Mondays • Tailored to your listening</p>
            <div class="hero-card-visual">
              ${A.coverSvg('hero-2', { bg: '#162447', a1: '#E43F5A', a2: '#F6F7F8', style: 2, wide: true, label: 'DISCOVER WEEKLY', sub: '30 fresh picks every Monday' })}
              <div class="hero-card-footer">
                <p>A personal blend of indie electronics, late-night R&amp;B, and acoustic discoveries.</p>
                <button type="button" class="hero-play-circle" data-action="play-playlist" data-id="pl-discover-weekly" aria-label="Play Discover Weekly">${A.icon('play', 16)}</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="section-header">
          <h2 class="section-title">Quick Picks</h2>
          <button type="button" class="section-link" data-action="navigate" data-view="browse">Browse All</button>
        </div>
        <div class="quick-picks-grid">
          ${quickTracks.map((t) => {
            const playing = st.currentTrackId === t.id;
            return `
              <div class="quick-pick-row ${playing ? 'is-playing' : ''}" data-action="play-track" data-id="${A.esc(t.id)}">
                <div class="quick-pick-art">${A.coverSvg(t.id, trackPalette(t))}</div>
                <div class="quick-pick-meta">
                  <div class="quick-pick-title">${A.esc(t.title)}</div>
                  <div class="quick-pick-sub">${A.esc(trackArtistLabel(t))} • ${A.esc(trackAlbumLabel(t))}</div>
                </div>
                <button type="button" class="icon-btn ${st.likedTrackIds.includes(t.id) ? 'is-liked' : ''}" data-action="toggle-like" data-id="${A.esc(t.id)}" aria-label="Like">
                  ${A.icon(st.likedTrackIds.includes(t.id) ? 'heartFill' : 'heart', 15)}
                </button>
              </div>
            `;
          }).join('')}
        </div>
      </section>

      <section class="section">
        <div class="section-header">
          <h2 class="section-title">Made For You</h2>
          <button type="button" class="section-link" data-action="navigate" data-view="stats">See Listening Stats</button>
        </div>
        <div class="card-grid">
          ${madeForYou.map(playlistCardHtml).join('')}
        </div>
      </section>

      <section class="section">
        <div class="section-header">
          <h2 class="section-title">New Releases</h2>
          <button type="button" class="section-link" data-action="navigate" data-view="browse">Explore Albums</button>
        </div>
        <div class="card-grid">
          ${D.ALBUMS.slice(0, 5).map(albumCardHtml).join('')}
        </div>
      </section>

      ${recent.length ? `
        <section class="section">
          <div class="section-header">
            <h2 class="section-title">Recently Played</h2>
          </div>
          <div class="card-grid">
            ${recent.map((t) => `
              <div class="media-card" data-action="play-track" data-id="${A.esc(t.id)}">
                <div class="media-card-art">
                  ${A.coverSvg(t.id, trackPalette(t))}
                  <button type="button" class="card-play-fab" data-action="play-track" data-id="${A.esc(t.id)}" aria-label="Play ${A.esc(t.title)}">${A.icon('play', 16)}</button>
                </div>
                <div class="media-card-title">${A.esc(t.title)}</div>
                <div class="media-card-sub">${A.esc(trackArtistLabel(t))}</div>
              </div>
            `).join('')}
          </div>
        </section>
      ` : ''}
    `;
  }

  /* 2. BROWSE */
  function viewBrowse() {
    const topTracks = D.TRACKS.slice().sort((a, b) => parseInt(b.plays.replace(/,/g, ''), 10) - parseInt(a.plays.replace(/,/g, ''), 10)).slice(0, 8);
    return `
      <div class="page-header">
        <div>
          <h1 class="page-title">Browse</h1>
          <p class="page-subtitle">Top charts, moods, genres, and Spatial Audio spotlights</p>
        </div>
      </div>

      <section class="section">
        <div class="section-header"><h2 class="section-title">Moods &amp; Genres</h2></div>
        <div class="genre-grid">
          ${D.GENRES.map((g) => `
            <button type="button" class="genre-tile" style="background:${g.bg};" data-action="browse-genre" data-genre="${A.esc(g.id)}">
              <span class="genre-tile-kicker">${A.esc(g.kicker)}</span>
              <span>${A.esc(g.title)}</span>
            </button>
          `).join('')}
        </div>
      </section>

      <section class="section">
        <div class="section-header">
          <h2 class="section-title">Top 100 Global — Highlights</h2>
          <button type="button" class="btn btn-secondary btn-sm" data-action="play-track" data-id="${topTracks[0].id}" data-queue="${topTracks.map((t) => t.id).join(',')}">${A.icon('play', 13)} Play Chart</button>
        </div>
        <div class="panel" style="padding:8px 10px;">
          ${renderTrackTable(topTracks)}
        </div>
      </section>

      <section class="section">
        <div class="section-header"><h2 class="section-title">Featured Artists</h2></div>
        <div class="card-grid">
          ${D.ARTISTS.slice(0, 5).map(artistCardHtml).join('')}
        </div>
      </section>
    `;
  }

  /* 3. SEARCH */
  function viewSearch() {
    const st = S.state;
    const q = (st.searchQuery || '').trim().toLowerCase();
    const filter = st.searchFilter || 'all';

    const tracks = S.allTracks().filter((t) => {
      if (!q) return false;
      if (q.startsWith('mood:')) return (t.mood || '').toLowerCase() === q.replace('mood:', '').trim();
      return (
        t.title.toLowerCase().includes(q) ||
        trackArtistLabel(t).toLowerCase().includes(q) ||
        trackAlbumLabel(t).toLowerCase().includes(q) ||
        (t.genre || '').toLowerCase().includes(q)
      );
    });
    const artists = q ? D.ARTISTS.filter((a) => a.name.toLowerCase().includes(q) || a.genre.toLowerCase().includes(q)) : [];
    const albums = q ? D.ALBUMS.filter((a) => a.title.toLowerCase().includes(q) || a.genre.toLowerCase().includes(q)) : [];
    const playlists = q ? S.allPlaylists().filter((p) => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)) : [];
    const podcasts = q ? D.PODCASTS.filter((p) => p.title.toLowerCase().includes(q) || p.host.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)) : [];

    return `
      <div class="page-header">
        <div>
          <h1 class="page-title">Search</h1>
          <p class="page-subtitle">Songs, artists, albums, playlists, podcasts, and local files</p>
        </div>
      </div>

      <div style="margin-bottom:16px; max-width:640px;">
        <div style="position:relative;">
          <span style="position:absolute; left:12px; top:50%; transform:translateY(-50%); color:var(--text-tertiary); pointer-events:none;">${A.icon('search', 17)}</span>
          <input id="page-search-input" type="search" class="input" style="height:44px; padding-left:40px; font-size:15px;" placeholder="What do you want to play?" value="${A.esc(st.searchQuery)}" />
        </div>
      </div>

      ${!q ? `
        <section class="section">
          <div class="section-header"><h2 class="section-title">Recent Searches</h2></div>
          <div class="pill-row">
            ${st.recentSearches.map((term) => `<button type="button" class="filter-pill" data-action="apply-search" data-term="${A.esc(term)}">${A.esc(term)}</button>`).join('')}
          </div>
        </section>
        <section class="section">
          <div class="section-header"><h2 class="section-title">Browse All Categories</h2></div>
          <div class="genre-grid">
            ${D.GENRES.map((g) => `
              <button type="button" class="genre-tile" style="background:${g.bg};" data-action="browse-genre" data-genre="${A.esc(g.id)}">
                <span class="genre-tile-kicker">${A.esc(g.kicker)}</span>
                <span>${A.esc(g.title)}</span>
              </button>
            `).join('')}
          </div>
        </section>
      ` : `
        <div class="pill-row" style="margin-bottom:20px;">
          ${['all', 'songs', 'artists', 'albums', 'playlists', 'podcasts'].map((f) => `
            <button type="button" class="filter-pill ${filter === f ? 'is-active' : ''}" data-action="set-search-filter" data-value="${f}">${f[0].toUpperCase() + f.slice(1)}</button>
          `).join('')}
        </div>

        ${(filter === 'all' || filter === 'songs') && tracks.length ? `
          <section class="section">
            <h2 class="section-title" style="margin-bottom:10px;">Songs (${tracks.length})</h2>
            <div class="panel" style="padding:8px 10px;">${renderTrackTable(tracks)}</div>
          </section>
        ` : ''}

        ${(filter === 'all' || filter === 'artists') && artists.length ? `
          <section class="section">
            <h2 class="section-title" style="margin-bottom:12px;">Artists</h2>
            <div class="card-grid">${artists.map(artistCardHtml).join('')}</div>
          </section>
        ` : ''}

        ${(filter === 'all' || filter === 'albums') && albums.length ? `
          <section class="section">
            <h2 class="section-title" style="margin-bottom:12px;">Albums</h2>
            <div class="card-grid">${albums.map(albumCardHtml).join('')}</div>
          </section>
        ` : ''}

        ${(filter === 'all' || filter === 'playlists') && playlists.length ? `
          <section class="section">
            <h2 class="section-title" style="margin-bottom:12px;">Playlists</h2>
            <div class="card-grid">${playlists.map(playlistCardHtml).join('')}</div>
          </section>
        ` : ''}

        ${(filter === 'all' || filter === 'podcasts') && podcasts.length ? `
          <section class="section">
            <h2 class="section-title" style="margin-bottom:12px;">Podcasts</h2>
            <div class="card-grid">${podcasts.map((p) => `
              <div class="media-card" data-action="navigate" data-view="podcasts">
                <div class="media-card-art">${A.coverSvg(p.id, p.palette)}</div>
                <div class="media-card-title">${A.esc(p.title)}</div>
                <div class="media-card-sub">${A.esc(p.host)}</div>
              </div>
            `).join('')}</div>
          </section>
        ` : ''}

        ${!tracks.length && !artists.length && !albums.length && !playlists.length && !podcasts.length ? `
          <div class="empty-state">
            <h3>No results for “${A.esc(st.searchQuery)}”</h3>
            <p>Try searching for “Velvet”, “Soren”, “Lo-Fi”, or “Synth Pop”.</p>
          </div>
        ` : ''}
      `}
    `;
  }

  /* 4. AI DJ */
  function viewAiDj() {
    const st = S.state;
    const seg = D.DJ_SEGMENTS[st.djSegmentIndex] || D.DJ_SEGMENTS[0];
    const segTracks = seg.trackIds.map((id) => S.getTrack(id)).filter(Boolean);

    return `
      <div class="page-header">
        <div>
          <h1 class="page-title">AI DJ</h1>
          <p class="page-subtitle">Personal music guide powered by your listening history</p>
        </div>
        <span class="badge badge-solid-accent">Premium Feature</span>
      </div>

      <div class="dj-hero">
        <div class="dj-orb ${st.djActive && st.isPlaying ? 'is-active' : ''}">
          <span></span><span></span><span></span><span></span>
        </div>
        <div style="flex:1; min-width:0;">
          <span class="badge badge-solid-accent" style="margin-bottom:10px;">${A.esc(seg.label)}</span>
          <h2 style="margin:0 0 8px; font-size:26px; letter-spacing:-0.025em;">${st.djActive ? 'Now Spinning For You' : 'Meet Your Personal DJ'}</h2>
          <p style="margin:0 0 18px; color:#D4D4DC; font-size:14.5px; line-height:1.5;">“${A.esc(seg.caption)}”</p>
          <div class="pill-row">
            <button type="button" class="btn btn-primary btn-lg btn-pill" data-action="start-ai-dj" data-seg="${st.djSegmentIndex}">
              ${A.icon('play', 16)} ${st.djActive ? 'Play This Set' : 'Start AI DJ'}
            </button>
            <button type="button" class="btn btn-secondary btn-lg btn-pill" style="background:#2A2A34; color:#FFFFFF; border-color:#3F3F4B;" data-action="next-dj-seg">
              ${A.icon('spark', 15)} Switch Vibe
            </button>
          </div>
        </div>
      </div>

      <section class="section">
        <h2 class="section-title" style="margin-bottom:12px;">Choose a Session Mood</h2>
        <div class="pill-row">
          ${D.DJ_SEGMENTS.map((s, idx) => `
            <button type="button" class="filter-pill ${st.djSegmentIndex === idx ? 'is-active' : ''}" data-action="start-ai-dj" data-seg="${idx}">
              ${A.esc(s.label)}
            </button>
          `).join('')}
        </div>
      </section>

      <section class="section">
        <h2 class="section-title" style="margin-bottom:12px;">Up Next in “${A.esc(seg.label)}”</h2>
        <div class="panel" style="padding:8px 10px;">
          ${renderTrackTable(segTracks)}
        </div>
      </section>
    `;
  }

  /* 5. PODCASTS & AUDIOBOOKS */
  function viewPodcasts() {
    const st = S.state;
    return `
      <div class="page-header">
        <div>
          <h1 class="page-title">Podcasts &amp; Shows</h1>
          <p class="page-subtitle">Deep dives, audio essays, and adjustable playback speed</p>
        </div>
        <div class="pill-row">
          <span style="font-size:12px; color:var(--text-secondary); font-weight:600;">Speed:</span>
          ${[1, 1.25, 1.5, 2].map((r) => `
            <button type="button" class="filter-pill ${st.playbackRate === r ? 'is-active' : ''}" data-action="set-speed" data-value="${r}">${r}×</button>
          `).join('')}
        </div>
      </div>

      <section class="section">
        <h2 class="section-title" style="margin-bottom:14px;">Featured Shows</h2>
        <div class="card-grid card-grid-4">
          ${D.PODCASTS.map((p) => `
            <div class="media-card">
              <div class="media-card-art">${A.coverSvg(p.id, p.palette)}</div>
              <div class="media-card-title">${A.esc(p.title)}</div>
              <div class="media-card-sub">${A.esc(p.host)} • ${A.esc(p.category)}</div>
            </div>
          `).join('')}
        </div>
      </section>

      <section class="section">
        <h2 class="section-title" style="margin-bottom:14px;">Latest Episodes</h2>
        ${D.PODCASTS.map((p) => p.episodes.map((ep) => `
          <div class="episode-card">
            <div class="episode-art">${A.coverSvg(ep.id, p.palette)}</div>
            <div style="flex:1; min-width:0;">
              <div style="font-size:11.5px; font-weight:700; color:var(--accent-text); text-transform:uppercase; letter-spacing:0.04em;">${A.esc(p.title)} • ${A.esc(ep.date)}</div>
              <div style="font-size:16px; font-weight:700; margin:2px 0 4px;">${A.esc(ep.title)}</div>
              <p style="margin:0 0 10px; font-size:13px; color:var(--text-secondary);">${A.esc(ep.desc)}</p>
              <div class="pill-row">
                <button type="button" class="btn btn-primary btn-sm btn-pill" data-action="play-track" data-id="${A.esc(ep.trackId)}">
                  ${A.icon('play', 12)} Play (${Math.round(ep.duration / 60)} min)
                </button>
                <button type="button" class="btn btn-secondary btn-sm btn-pill" data-action="open-sleep">
                  ${A.icon('timer', 13)} Sleep Timer
                </button>
              </div>
            </div>
          </div>
        `).join('')).join('')}
      </section>
    `;
  }

  /* 6. CONCERTS & LIVE EVENTS */
  function viewConcerts() {
    const st = S.state;
    return `
      <div class="page-header">
        <div>
          <h1 class="page-title">Concerts &amp; Live Events</h1>
          <p class="page-subtitle">Upcoming shows from artists in your rotation</p>
        </div>
      </div>

      <div class="panel" style="padding:0;">
        ${D.CONCERTS.map((c) => {
          const art = S.getArtist(c.artistId);
          const going = st.rsvpConcertIds.includes(c.id);
          return `
            <div class="concert-row">
              <div style="display:flex; align-items:center; gap:14px; min-width:0;">
                <div class="concert-date-box">
                  <span class="concert-date-month">${A.esc(c.month)}</span>
                  <span class="concert-date-day">${A.esc(c.day)}</span>
                </div>
                <div style="min-width:0;">
                  <div style="font-size:15px; font-weight:700;">${A.esc(art ? art.name : 'Live Artist')}</div>
                  <div style="font-size:13px; color:var(--text-secondary);">${A.esc(c.venue)} • ${A.esc(c.city)}</div>
                  <div style="font-size:12px; color:var(--text-tertiary); margin-top:2px;">${A.esc(c.price)}</div>
                </div>
              </div>
              <button type="button" class="btn ${going ? 'btn-outline-accent' : 'btn-secondary'} btn-sm btn-pill" data-action="toggle-rsvp" data-id="${A.esc(c.id)}">
                ${going ? A.icon('check', 13) + ' Interested' : 'I’m Interested'}
              </button>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  /* 7. LIBRARY */
  function viewLibrary() {
    const st = S.state;
    const tab = st.libraryTab || 'songs';
    const q = (st.libraryQuery || '').toLowerCase();

    function filterAndSortTracks(list) {
      let out = list.slice();
      if (q) {
        out = out.filter((t) =>
          t.title.toLowerCase().includes(q) ||
          trackArtistLabel(t).toLowerCase().includes(q) ||
          trackAlbumLabel(t).toLowerCase().includes(q)
        );
      }
      if (st.librarySort === 'artist') out.sort((a, b) => trackArtistLabel(a).localeCompare(trackArtistLabel(b)));
      else if (st.librarySort === 'duration') out.sort((a, b) => (a.duration || 0) - (b.duration || 0));
      else out.sort((a, b) => a.title.localeCompare(b.title));
      return out;
    }

    const likedTracks = filterAndSortTracks(st.likedTrackIds.map((id) => S.getTrack(id)).filter(Boolean));
    const downloadedTracks = filterAndSortTracks(st.downloadedTrackIds.map((id) => S.getTrack(id)).filter(Boolean));
    const localTracks = filterAndSortTracks(st.localTracks);

    let body = '';
    if (tab === 'songs') {
      body = `<div class="panel" style="padding:8px 10px;">${renderTrackTable(likedTracks, { emptyTitle: 'No liked songs match', emptyDesc: 'Tap the heart on any song to save it to your library.' })}</div>`;
    } else if (tab === 'downloaded') {
      body = `<div class="panel" style="padding:8px 10px;">${renderTrackTable(downloadedTracks, { emptyTitle: 'No offline downloads', emptyDesc: 'Download songs, albums, or playlists with Premium for offline listening.' })}</div>`;
    } else if (tab === 'local') {
      body = `
        <div class="import-dropzone">
          <div>
            <div style="font-size:15px; font-weight:700;">Import Local Audio Files</div>
            <div style="font-size:13px; color:var(--text-secondary);">Drag &amp; drop or select MP3, WAV, M4A, FLAC, or OGG files — plays with full 6-band EQ.</div>
          </div>
          <button type="button" class="btn btn-primary" data-action="trigger-import">${A.icon('upload', 15)} Choose Files</button>
        </div>
        <div class="panel" style="padding:8px 10px;">${renderTrackTable(localTracks, { emptyTitle: 'No local files imported yet', emptyDesc: 'Click “Choose Files” or drop audio files anywhere in the window.' })}</div>
      `;
    } else if (tab === 'albums') {
      body = `<div class="card-grid">${D.ALBUMS.map(albumCardHtml).join('')}</div>`;
    } else if (tab === 'artists') {
      const followed = D.ARTISTS.filter((a) => st.followedArtistIds.includes(a.id));
      body = followed.length
        ? `<div class="card-grid">${followed.map(artistCardHtml).join('')}</div>`
        : `<div class="empty-state"><h3>Not following any artists yet</h3><p>Explore Browse to follow artists you love.</p></div>`;
    } else if (tab === 'playlists') {
      body = `<div class="card-grid">${S.allPlaylists().map(playlistCardHtml).join('')}</div>`;
    }

    const showTrackControls = tab === 'songs' || tab === 'downloaded' || tab === 'local';

    return `
      <div class="page-header">
        <div>
          <h1 class="page-title">Library</h1>
          <p class="page-subtitle">${st.likedTrackIds.length} Liked • ${st.downloadedTrackIds.length} Downloaded • ${st.userPlaylists.length} Custom Playlists</p>
        </div>
        <div class="pill-row">
          <button type="button" class="btn btn-secondary btn-sm" data-action="trigger-import">${A.icon('upload', 14)} Import Audio</button>
          <button type="button" class="btn btn-primary btn-sm" data-action="open-create-playlist">${A.icon('plus', 14)} New Playlist</button>
        </div>
      </div>

      <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:12px; margin-bottom:18px;">
        <div class="pill-row">
          ${[
            ['songs', 'Liked Songs'],
            ['playlists', 'Playlists'],
            ['albums', 'Albums'],
            ['artists', 'Artists'],
            ['downloaded', 'Downloaded'],
            ['local', `Local Files (${st.localTracks.length})`]
          ].map(([id, label]) => `
            <button type="button" class="filter-pill ${tab === id ? 'is-active' : ''}" data-action="set-lib-tab" data-value="${id}">${label}</button>
          `).join('')}
        </div>

        ${showTrackControls ? `
          <div style="display:flex; align-items:center; gap:8px;">
            <input id="lib-filter-input" type="search" class="input" style="width:190px; height:32px; padding:0 10px;" placeholder="Filter tracks..." value="${A.esc(st.libraryQuery)}" />
            <select id="lib-sort-select" class="select" style="height:32px; min-width:120px; padding:0 8px;">
              <option value="title" ${st.librarySort === 'title' ? 'selected' : ''}>Sort: Title</option>
              <option value="artist" ${st.librarySort === 'artist' ? 'selected' : ''}>Sort: Artist</option>
              <option value="duration" ${st.librarySort === 'duration' ? 'selected' : ''}>Sort: Length</option>
            </select>
          </div>
        ` : ''}
      </div>

      ${body}
    `;
  }

  /* 8. PLAYLIST DETAIL */
  function viewPlaylist(id) {
    const pl = S.getPlaylist(id);
    if (!pl) return `<div class="empty-state"><h3>Playlist not found</h3></div>`;
    const tracks = pl.trackIds.map((tid) => S.getTrack(tid)).filter(Boolean);
    const totalSec = tracks.reduce((sum, t) => sum + (t.duration || 0), 0);
    const isEditable = !pl.editorial;

    return `
      <div class="detail-hero">
        <div class="detail-art">${A.coverSvg(pl.id, pl.palette)}</div>
        <div class="detail-info">
          <div class="detail-type">${pl.editorial ? 'Curated Playlist' : 'Your Playlist'}${pl.collaborative ? ' • Collaborative' : ''}</div>
          <h1 class="detail-title">${A.esc(pl.name)}</h1>
          <p class="detail-subtitle">${A.esc(pl.description)}</p>
          <div class="detail-meta-row">
            <span>${A.esc(pl.owner)}</span>
            <span>•</span>
            <span>${tracks.length} songs</span>
            <span>•</span>
            <span>${Math.max(1, Math.round(totalSec / 60))} min</span>
            ${pl.collaborative ? '<span class="badge badge-blue">Invite Link Active</span>' : ''}
          </div>
          <div class="detail-actions">
            <button type="button" class="btn btn-primary btn-pill" data-action="play-playlist" data-id="${A.esc(pl.id)}" ${tracks.length ? '' : 'disabled'}>
              ${A.icon('play', 15)} Play
            </button>
            <button type="button" class="btn btn-secondary btn-pill" data-action="toggle-smart-shuffle">
              ${A.icon('spark', 15)} ${S.state.smartShuffle ? 'Smart Shuffle: On' : 'Smart Shuffle'}
            </button>
            <button type="button" class="btn btn-secondary btn-pill" data-action="download-list" data-ids="${A.esc(pl.trackIds.join(','))}" data-label="${A.esc(pl.name)}">
              ${A.icon('download', 15)} Download
            </button>
            <button type="button" class="btn btn-ghost btn-sm" data-action="open-share" data-title="${A.esc(pl.name)}" data-sub="Playlist • ${tracks.length} songs">
              ${A.icon('share', 15)} Share
            </button>
            ${isEditable ? `
              <button type="button" class="btn btn-ghost btn-sm" data-action="open-edit-playlist" data-id="${A.esc(pl.id)}">${A.icon('edit', 14)} Edit</button>
              <button type="button" class="btn btn-ghost btn-sm" style="color:var(--accent-text);" data-action="delete-playlist" data-id="${A.esc(pl.id)}">${A.icon('trash', 14)} Delete</button>
            ` : ''}
          </div>
        </div>
      </div>

      <div class="panel" style="padding:8px 10px;">
        ${renderTrackTable(tracks, { playlistId: isEditable ? pl.id : null })}
      </div>
    `;
  }

  /* 9. ALBUM DETAIL */
  function viewAlbum(id) {
    const alb = S.getAlbum(id);
    if (!alb) return `<div class="empty-state"><h3>Album not found</h3></div>`;
    const artist = S.getArtist(alb.artistId);
    const tracks = D.TRACKS.filter((t) => t.albumId === alb.id);
    const totalSec = tracks.reduce((sum, t) => sum + t.duration, 0);

    return `
      <div class="detail-hero">
        <div class="detail-art">${A.coverSvg(alb.id, alb.palette)}</div>
        <div class="detail-info">
          <div class="detail-type">Album • ${alb.year}</div>
          <h1 class="detail-title">${A.esc(alb.title)}</h1>
          <p class="detail-subtitle">
            <button type="button" class="track-artist-link" style="font-size:16px; font-weight:600; color:var(--accent-text);" data-action="navigate" data-view="artist" data-param="${A.esc(alb.artistId)}">${A.esc(artist ? artist.name : '')}</button>
          </p>
          <div class="detail-meta-row">
            <span>${A.esc(alb.genre)}</span>
            <span>•</span>
            <span>${tracks.length} tracks, ${Math.round(totalSec / 60)} min</span>
            ${alb.lossless ? '<span class="badge badge-neutral">Lossless</span>' : ''}
            ${alb.atmos ? '<span class="badge badge-neutral">Dolby Atmos</span>' : ''}
          </div>
          <div class="detail-actions">
            <button type="button" class="btn btn-primary btn-pill" data-action="play-album" data-id="${A.esc(alb.id)}">${A.icon('play', 15)} Play Album</button>
            <button type="button" class="btn btn-secondary btn-pill" data-action="download-list" data-ids="${A.esc(tracks.map((t) => t.id).join(','))}" data-label="${A.esc(alb.title)}">${A.icon('download', 15)} Download</button>
            <button type="button" class="btn btn-ghost btn-sm" data-action="open-share" data-title="${A.esc(alb.title)}" data-sub="Album by ${A.esc(artist ? artist.name : '')}">${A.icon('share', 15)} Share</button>
          </div>
        </div>
      </div>

      <div class="panel" style="padding:8px 10px;">
        ${renderTrackTable(tracks)}
      </div>
      <div style="margin-top:16px; font-size:12px; color:var(--text-tertiary);">℗ ${alb.year} ${A.esc(alb.label)} • Mastered for Cadence Lossless</div>
    `;
  }

  /* 10. ARTIST DETAIL */
  function viewArtist(id) {
    const art = S.getArtist(id);
    if (!art) return `<div class="empty-state"><h3>Artist not found</h3></div>`;
    const following = S.state.followedArtistIds.includes(art.id);
    const tracks = D.TRACKS.filter((t) => t.artistId === art.id);
    const albums = D.ALBUMS.filter((a) => a.artistId === art.id);
    const shows = D.CONCERTS.filter((c) => c.artistId === art.id);

    return `
      <div class="detail-hero">
        <div class="detail-art is-round">${A.coverSvg(art.id, art.palette)}</div>
        <div class="detail-info">
          <div class="detail-type">${art.verified ? 'Verified Artist' : 'Artist'} • ${A.esc(art.city)}</div>
          <h1 class="detail-title">${A.esc(art.name)}</h1>
          <div class="detail-meta-row">
            <span>${A.esc(art.monthlyListeners)} monthly listeners</span>
            <span>•</span>
            <span>${A.esc(art.genre)}</span>
          </div>
          <p class="detail-subtitle" style="max-width:600px;">${A.esc(art.bio)}</p>
          <div class="detail-actions">
            <button type="button" class="btn btn-primary btn-pill" data-action="play-track" data-id="${A.esc(tracks[0] ? tracks[0].id : '')}" data-queue="${A.esc(tracks.map((t) => t.id).join(','))}">${A.icon('play', 15)} Play Top Songs</button>
            <button type="button" class="btn ${following ? 'btn-outline-accent' : 'btn-secondary'} btn-pill" data-action="toggle-follow" data-id="${A.esc(art.id)}">${following ? A.icon('check', 14) + ' Following' : 'Follow'}</button>
          </div>
        </div>
      </div>

      <section class="section">
        <h2 class="section-title" style="margin-bottom:12px;">Popular Songs</h2>
        <div class="panel" style="padding:8px 10px;">${renderTrackTable(tracks)}</div>
      </section>

      <section class="section">
        <h2 class="section-title" style="margin-bottom:12px;">Discography</h2>
        <div class="card-grid">${albums.map(albumCardHtml).join('')}</div>
      </section>

      ${shows.length ? `
        <section class="section">
          <h2 class="section-title" style="margin-bottom:12px;">Upcoming Concerts</h2>
          <div class="panel" style="padding:0;">
            ${shows.map((c) => `
              <div class="concert-row">
                <div style="display:flex; align-items:center; gap:14px;">
                  <div class="concert-date-box"><span class="concert-date-month">${c.month}</span><span class="concert-date-day">${c.day}</span></div>
                  <div><strong>${A.esc(c.venue)}</strong><div style="font-size:12.5px; color:var(--text-secondary);">${A.esc(c.city)} • ${A.esc(c.price)}</div></div>
                </div>
                <button type="button" class="btn btn-secondary btn-sm btn-pill" data-action="toggle-rsvp" data-id="${c.id}">${S.state.rsvpConcertIds.includes(c.id) ? 'Interested' : 'RSVP'}</button>
              </div>
            `).join('')}
          </div>
        </section>
      ` : ''}
    `;
  }

  /* 11. WRAPPED / LISTENING STATS */
  function viewStats() {
    const st = S.state;
    const topEntries = Object.entries(st.playCountsByTrack)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([id, count]) => ({ track: S.getTrack(id), count }))
      .filter((x) => x.track);
    const maxCount = topEntries.length ? Math.max(...topEntries.map((x) => x.count)) : 1;

    const genreStats = [
      { label: 'Alt R&B', pct: 34, color: '#FA243C' },
      { label: 'Indie Electronic', pct: 28, color: '#2563EB' },
      { label: 'Synth Pop', pct: 19, color: '#7C3AED' },
      { label: 'Lo-Fi Jazz', pct: 12, color: '#0F766E' },
      { label: 'Classical', pct: 7, color: '#C97A00' }
    ];

    return `
      <div class="page-header">
        <div>
          <h1 class="page-title">Your Wrapped &amp; Stats</h1>
          <p class="page-subtitle">Live listening breakdown across PC and mobile</p>
        </div>
        <button type="button" class="btn btn-secondary btn-pill" data-action="open-share" data-title="My Cadence Wrapped 2026" data-sub="${st.minutesListened.toLocaleString()} minutes listened">${A.icon('share', 14)} Share Recap</button>
      </div>

      <div class="wrapped-hero">
        <div>
          <span class="badge badge-solid-accent">2026 Recap</span>
          <h2>${st.minutesListened.toLocaleString()} minutes of pure sound.</h2>
          <p>Your Audio Aura is <strong>Warm &amp; Focused</strong> — peaking between 8 PM and midnight in Lossless Audio.</p>
        </div>
        <div style="background:#222229; border:1px solid #34343E; border-radius:16px; padding:18px;">
          <div style="font-size:11px; text-transform:uppercase; letter-spacing:0.06em; color:#A1A1AA; font-weight:700;">Top Track of the Year</div>
          <div style="display:flex; align-items:center; gap:12px; margin-top:10px;">
            <div style="width:56px; height:56px; border-radius:8px; overflow:hidden; flex-shrink:0;">
              ${topEntries[0] ? A.coverSvg(topEntries[0].track.id, trackPalette(topEntries[0].track)) : ''}
            </div>
            <div>
              <div style="font-size:17px; font-weight:800;">${topEntries[0] ? A.esc(topEntries[0].track.title) : 'Northern Signal'}</div>
              <div style="font-size:13px; color:#C4C4CF;">${topEntries[0] ? A.esc(trackArtistLabel(topEntries[0].track)) : 'Soren Halvorsen'}</div>
            </div>
          </div>
        </div>
      </div>

      <div class="stats-grid">
        <div class="stat-card"><div class="stat-label">Minutes Listened</div><div class="stat-value">${st.minutesListened.toLocaleString()}</div><div class="stat-sub">+18% vs last month</div></div>
        <div class="stat-card"><div class="stat-label">Liked Songs</div><div class="stat-value">${st.likedTrackIds.length}</div><div class="stat-sub">Saved in Library</div></div>
        <div class="stat-card"><div class="stat-label">Offline Ready</div><div class="stat-value">${st.downloadedTrackIds.length}</div><div class="stat-sub">Lossless downloads</div></div>
        <div class="stat-card"><div class="stat-label">Audio Tier</div><div class="stat-value" style="font-size:22px;">${A.esc(S.getQualityBadge())}</div><div class="stat-sub">${S.isPremium() ? 'Premium Active' : 'Free Plan'}</div></div>
      </div>

      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(280px, 1fr)); gap:18px;">
        <div class="panel">
          <h2 class="section-title" style="margin-bottom:14px;">Top Tracks</h2>
          ${topEntries.map((item) => `
            <div class="bar-row">
              <div class="bar-label">${A.esc(item.track.title)}</div>
              <div class="bar-track"><div class="bar-fill" style="width:${Math.round((item.count / maxCount) * 100)}%;"></div></div>
              <div class="bar-val">${item.count}×</div>
            </div>
          `).join('')}
        </div>

        <div class="panel">
          <h2 class="section-title" style="margin-bottom:14px;">Top Genres</h2>
          ${genreStats.map((g) => `
            <div class="bar-row">
              <div class="bar-label">${A.esc(g.label)}</div>
              <div class="bar-track"><div class="bar-fill" style="width:${g.pct}%; background:${g.color};"></div></div>
              <div class="bar-val">${g.pct}%</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  /* 12. SEARCHABLE 10-SECTION SETTINGS (Look & Feel + Audio active first) */
  function viewSettings() {
    const st = S.state;
    const q = (st.settingsSearch || '').trim().toLowerCase();
    const wakeSupported = 'wakeLock' in navigator;

    const sections = [
      { id: 'look', label: 'Look and feel', keywords: 'background solid black ambient wallpaper font notification icon animation speed ui scale start at library keep screen on wake lock theme' },
      { id: 'audio', label: 'Audio', keywords: 'audio info crossfade fade play pause stop seek gapless replay gain preamp focus call resume equalizer eq bass treble resampler dvc dac bit perfect' },
      { id: 'viz', label: 'Visualization', keywords: 'visualizer milk preset opacity timeout bars hd fps' },
      { id: 'bg', label: 'Background', keywords: 'gradient blur detail saturation list background' },
      { id: 'art', label: 'Album art', keywords: 'album artist cover download cache aspect resolution' },
      { id: 'library', label: 'Library', keywords: 'rescan folders ignore short remember progress threshold import export playlist' },
      { id: 'headset', label: 'Headset and Bluetooth', keywords: 'wired bluetooth button single double triple beep vibrate' },
      { id: 'lock', label: 'Lock screen', keywords: 'lock screen blur media buttons unlock timeout' },
      { id: 'misc', label: 'Misc', keywords: 'buffer user agent region shizuku adb volume keys' },
      { id: 'about', label: 'About', keywords: 'version changelog licenses privacy policy' }
    ];

    const matches = (sec) => !q || sec.label.toLowerCase().includes(q) || sec.keywords.includes(q);
    const activeSec = q ? (sections.find(matches) ? st.settingsSection : 'look') : (st.settingsSection || 'look');
    const show = (id) => q ? matches(sections.find((s) => s.id === id)) : activeSec === id;

    function disabledNote(label, reason) {
      return `
        <div class="settings-row" style="opacity:0.58;">
          <div>
            <div class="settings-label">${A.esc(label)} <span class="badge badge-neutral" style="margin-left:6px;">Android Only</span></div>
            <div class="settings-desc">${A.esc(reason)}</div>
          </div>
          <label class="switch"><input type="checkbox" disabled /><span class="switch-track"></span></label>
        </div>
      `;
    }

    const iconChoice = (id, label) => {
      const svg = S.ICON_SVGS[id] || '';
      const active = st.appIcon === id;
      return `
        <button type="button" data-action="set-app-icon" data-value="${id}" style="display:flex; flex-direction:column; align-items:center; gap:5px; padding:8px 10px; border-radius:12px; background:${active ? 'var(--accent-soft)' : 'var(--bg-surface-alt)'};">
          <span style="width:36px; height:36px; display:block;">${svg}</span>
          <span style="font-size:11px; font-weight:700; color:${active ? 'var(--accent-text)' : 'var(--text-secondary)'};">${label}</span>
        </button>
      `;
    };

    const lookHtml = `
      <div class="settings-group-title" style="display:flex; justify-content:space-between; align-items:center;">
        <span>Look and feel</span>
        <button type="button" class="btn btn-ghost btn-sm" style="color:var(--accent-text); height:24px;" data-action="restore-section" data-section="look">Restore Defaults</button>
      </div>
      <div class="settings-group">
        <div class="settings-row">
          <div>
            <div class="settings-label">Background Mode</div>
            <div class="settings-desc">Solid black AMOLED, animated cover ambient glow, or custom wallpaper image.</div>
          </div>
          <select class="select" data-pa-setting="bgMode">
            <option value="solid-black" ${st.bgMode === 'solid-black' ? 'selected' : ''}>Solid Black</option>
            <option value="ambient" ${st.bgMode === 'ambient' ? 'selected' : ''}>Ambient Mode</option>
            <option value="wallpaper" ${st.bgMode === 'wallpaper' ? 'selected' : ''}>Custom Wallpaper</option>
          </select>
        </div>
        <div class="settings-row">
          <div>
            <div class="settings-label">Custom Wallpaper</div>
            <div class="settings-desc">${st.customWallpaper ? 'Custom wallpaper saved locally (persists after reload).' : 'Upload an image to use behind Now Playing and custom covers.'}</div>
          </div>
          <div class="pill-row">
            <button type="button" class="btn btn-secondary btn-sm" data-action="trigger-wallpaper">Choose Image</button>
            ${st.customWallpaper ? '<button type="button" class="btn btn-ghost btn-sm" style="color:var(--accent-text);" data-action="clear-wallpaper">Clear</button>' : ''}
          </div>
        </div>
        <div class="settings-row">
          <div>
            <div class="settings-label">Custom Font</div>
            <div class="settings-desc">Updates typography across the entire app immediately.</div>
          </div>
          <select class="select" data-pa-setting="fontFamily">
            <option value="system" ${st.fontFamily === 'system' ? 'selected' : ''}>System Sans (SF / Segoe)</option>
            <option value="geometric" ${st.fontFamily === 'geometric' ? 'selected' : ''}>Geometric Sans</option>
            <option value="serif" ${st.fontFamily === 'serif' ? 'selected' : ''}>Editorial Serif</option>
            <option value="rounded" ${st.fontFamily === 'rounded' ? 'selected' : ''}>Soft Rounded</option>
            <option value="mono" ${st.fontFamily === 'mono' ? 'selected' : ''}>Studio Monospace</option>
          </select>
        </div>
        <div class="settings-row">
          <div>
            <div class="settings-label">Notification Style</div>
            <div class="settings-desc">Configures MediaSession notification artwork metadata.</div>
          </div>
          <select class="select" data-pa-setting="notificationStyle">
            <option value="auto" ${st.notificationStyle === 'auto' ? 'selected' : ''}>Auto</option>
            <option value="colorised" ${st.notificationStyle === 'colorised' ? 'selected' : ''}>Media / Colorised</option>
            <option value="custom-cover" ${st.notificationStyle === 'custom-cover' ? 'selected' : ''}>Media with Custom Cover</option>
          </select>
        </div>
        <div class="settings-row" style="flex-direction:column; align-items:stretch;">
          <div style="margin-bottom:8px;">
            <div class="settings-label">App Icon</div>
            <div class="settings-desc">Updates browser tab icon &amp; app badge live and persists after reload.</div>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            ${iconChoice('crimson', 'Crimson')}
            ${iconChoice('vinyl', 'Vinyl')}
            ${iconChoice('cobalt', 'Cobalt')}
            ${iconChoice('emerald', 'Emerald')}
          </div>
        </div>
        <div class="settings-row">
          <div>
            <div class="settings-label">Animation Speed (<strong id="anim-speed-val">${Number(st.animSpeed).toFixed(2)}×</strong>)</div>
            <div class="settings-desc">Scales ambient and transition motion speed.</div>
          </div>
          <input type="range" class="slider slider-accent" min="0.25" max="2" step="0.25" value="${st.animSpeed}" style="width:150px;" data-pa-setting="animSpeed" />
        </div>
        <div class="settings-row">
          <div>
            <div class="settings-label">UI Scale (<strong id="ui-scale-val">${Math.round(st.uiScale * 100)}%</strong>)</div>
            <div class="settings-desc">Adjusts base interface and text scale live.</div>
          </div>
          <input type="range" class="slider slider-accent" min="0.85" max="1.2" step="0.05" value="${st.uiScale}" style="width:150px;" data-pa-setting="uiScale" />
        </div>
        <div class="settings-row">
          <div>
            <div class="settings-label">Start at Library</div>
            <div class="settings-desc">Opens directly on Library at startup; Back returns from player to current list.</div>
          </div>
          <label class="switch"><input type="checkbox" data-pa-setting="startAtLibrary" ${st.startAtLibrary ? 'checked' : ''} /><span class="switch-track"></span></label>
        </div>
        <div class="settings-row" style="${wakeSupported ? '' : 'opacity:0.58;'}">
          <div>
            <div class="settings-label">Keep Screen On ${wakeSupported ? '' : '<span class="badge badge-neutral">Unsupported</span>'}</div>
            <div class="settings-desc">${wakeSupported ? 'Uses Screen Wake Lock API while the player stays visible.' : 'This browser does not support the Screen Wake Lock API.'}</div>
          </div>
          <label class="switch"><input type="checkbox" data-pa-setting="keepScreenOn" ${st.keepScreenOn ? 'checked' : ''} ${wakeSupported ? '' : 'disabled'} /><span class="switch-track"></span></label>
        </div>
        <div class="settings-row">
          <div>
            <div class="settings-label">Desktop / Mobile Layout &amp; Theme</div>
            <div class="settings-desc">Preview PC or Mobile layout and toggle Light / Dark desktop theme.</div>
          </div>
          <div class="pill-row">
            <button type="button" class="btn ${st.theme === 'light' ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="set-theme" data-value="light">${A.icon('sun', 13)} Light</button>
            <button type="button" class="btn ${st.theme === 'dark' ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="set-theme" data-value="dark">${A.icon('moon', 13)} Dark</button>
            <button type="button" class="btn ${st.previewMode === 'mobile' ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="set-preview" data-value="${st.previewMode === 'mobile' ? 'desktop' : 'mobile'}">${A.icon(st.previewMode === 'mobile' ? 'desktop' : 'phone', 13)} ${st.previewMode === 'mobile' ? 'PC' : 'Mobile'}</button>
          </div>
        </div>
      </div>
    `;

    const audioHtml = `
      <div class="settings-group-title" style="display:flex; justify-content:space-between; align-items:center;">
        <span>Audio — Info, Fades, Gapless, ReplayGain &amp; Focus</span>
        <button type="button" class="btn btn-ghost btn-sm" style="color:var(--accent-text); height:24px;" data-action="restore-section" data-section="audio">Restore Defaults</button>
      </div>
      <div class="settings-group">
        <div class="settings-row">
          <div>
            <div class="settings-label">Audio Info &amp; Signal Chain</div>
            <div class="settings-desc">Inspect live decoder, sample rate, DSP chain, fades, and latency. Also available by long-pressing the small track meta pill on Now Playing &amp; Equalizer.</div>
          </div>
          <button type="button" class="btn btn-primary btn-sm" data-action="open-signal-chain">Inspect</button>
        </div>
        <div class="settings-row">
          <div>
            <div class="settings-label">Gapless Playback</div>
            <div class="settings-desc">Eliminate silence between sequential tracks when Auto Crossfade is 0s.</div>
          </div>
          <label class="switch"><input type="checkbox" data-pa-setting="gapless" ${st.gapless ? 'checked' : ''} /><span class="switch-track"></span></label>
        </div>
        <div class="settings-row">
          <div>
            <div class="settings-label">Auto Crossfade (End of Track): <strong id="crossfade-val">${st.crossfade}s</strong></div>
            <div class="settings-desc">Overlap and blend smoothly before a song ends.</div>
          </div>
          <input type="range" class="slider slider-accent" min="0" max="12" step="1" value="${st.crossfade}" style="width:150px;" data-setting="crossfade" />
        </div>
        <div class="settings-row">
          <div>
            <div class="settings-label">Crossfade on Manual Skip / Switch</div>
            <div class="settings-desc">Fade Song A out while Song B fades in on manual skip or track click.</div>
          </div>
          <label class="switch"><input type="checkbox" data-setting="manualCrossfade" ${st.manualCrossfade ? 'checked' : ''} /><span class="switch-track"></span></label>
        </div>
        <div class="settings-row" style="${st.manualCrossfade ? '' : 'opacity:0.5;'}">
          <div>
            <div class="settings-label">Manual Crossfade Length: <strong id="manual-crossfade-val">${Number(st.manualCrossfadeDuration).toFixed(1)}s</strong></div>
            <div class="settings-desc">Dual-deck equal-power overlap duration.</div>
          </div>
          <input type="range" class="slider slider-accent" min="0.5" max="8" step="0.5" value="${st.manualCrossfadeDuration}" style="width:150px;" data-setting="manualCrossfadeDuration" ${st.manualCrossfade ? '' : 'disabled'} />
        </div>
        <div class="settings-row">
          <div>
            <div class="settings-label">Play Fade Length: <strong id="play-fade-val">${st.playFadeMs} ms</strong></div>
            <div class="settings-desc">Smooth ramp-in when pressing Play.</div>
          </div>
          <input type="range" class="slider slider-accent" min="0" max="2000" step="20" value="${st.playFadeMs}" style="width:150px;" data-pa-setting="playFadeMs" />
        </div>
        <div class="settings-row">
          <div>
            <div class="settings-label">Pause Fade Length: <strong id="pause-fade-val">${st.pauseFadeMs} ms</strong></div>
            <div class="settings-desc">Smooth ramp-out before pausing playback.</div>
          </div>
          <input type="range" class="slider slider-accent" min="0" max="2000" step="20" value="${st.pauseFadeMs}" style="width:150px;" data-pa-setting="pauseFadeMs" />
        </div>
        <div class="settings-row">
          <div>
            <div class="settings-label">Stop Fade Length: <strong id="stop-fade-val">${st.stopFadeMs} ms</strong></div>
            <div class="settings-desc">Smooth ramp-out when stopping playback and resetting to 0:00.</div>
          </div>
          <div style="display:flex; align-items:center; gap:8px;">
            <input type="range" class="slider slider-accent" min="0" max="2500" step="25" value="${st.stopFadeMs}" style="width:120px;" data-pa-setting="stopFadeMs" />
            <button type="button" class="btn btn-secondary btn-sm" style="height:28px; padding:0 9px;" data-action="stop-playback">Test Stop</button>
          </div>
        </div>
        <div class="settings-row">
          <div>
            <div class="settings-label">Seek Fade Length: <strong id="seek-fade-val">${st.seekFadeMs} ms</strong></div>
            <div class="settings-desc">Anti-click dip &amp; restore ramp when scrubbing the seek bar or Waveseek.</div>
          </div>
          <input type="range" class="slider slider-accent" min="0" max="800" step="10" value="${st.seekFadeMs}" style="width:150px;" data-pa-setting="seekFadeMs" />
        </div>
        <div class="settings-row">
          <div>
            <div class="settings-label">ReplayGain</div>
            <div class="settings-desc">Normalize loudness by Track or Album gain inside the real DSP pipeline.</div>
          </div>
          <label class="switch"><input type="checkbox" data-pa-setting="replayGainEnabled" ${st.replayGainEnabled ? 'checked' : ''} /><span class="switch-track"></span></label>
        </div>
        <div class="settings-row" style="${st.replayGainEnabled ? '' : 'opacity:0.5;'}">
          <div>
            <div class="settings-label">ReplayGain Source &amp; Preamp (<strong id="rg-preamp-val">${st.replayGainPreampDb > 0 ? '+' : ''}${Number(st.replayGainPreampDb).toFixed(1)} dB</strong>)</div>
            <div class="settings-desc">Adjusts real ReplayGain gain stage live.</div>
          </div>
          <div style="display:flex; align-items:center; gap:8px;">
            <select class="select" style="min-width:100px;" data-pa-setting="replayGainSource" ${st.replayGainEnabled ? '' : 'disabled'}>
              <option value="track" ${st.replayGainSource === 'track' ? 'selected' : ''}>Track</option>
              <option value="album" ${st.replayGainSource === 'album' ? 'selected' : ''}>Album</option>
            </select>
            <input type="range" class="slider slider-accent" min="-12" max="12" step="0.5" value="${st.replayGainPreampDb}" style="width:100px;" data-pa-setting="replayGainPreampDb" ${st.replayGainEnabled ? '' : 'disabled'} />
          </div>
        </div>
        <div class="settings-row">
          <div>
            <div class="settings-label">Audio Focus — Resume on Start</div>
            <div class="settings-desc">Attempt to resume playback automatically when the app opens.</div>
          </div>
          <label class="switch"><input type="checkbox" data-pa-setting="resumeOnStart" ${st.resumeOnStart ? 'checked' : ''} /><span class="switch-track"></span></label>
        </div>
        <div class="settings-row">
          <div>
            <div class="settings-label">Audio Focus — Resume on Reopen / Focus Gain</div>
            <div class="settings-desc">Persisted focus preference (browser autoplay policies may require user gesture).</div>
          </div>
          <label class="switch"><input type="checkbox" data-pa-setting="resumeOnReopen" ${st.resumeOnReopen ? 'checked' : ''} /><span class="switch-track"></span></label>
        </div>
        ${disabledNote('Resume After Call / Duck / Focus Loss', 'Requires native Android AudioManager telephony focus events (unavailable in Web/PWA).')}
        ${disabledNote('Direct Volume Control (DVC) & BT Absolute Volume', 'Requires native Android audio HAL & Bluetooth stack access.')}
        ${disabledNote('Outputs (AAudio / OpenSL ES / USB DAC / Bit-Perfect 64-bit)', 'Browsers route Web Audio Float32 through the OS mixer and cannot open direct USB DAC or OpenSL ES drivers.')}
      </div>

      <div class="settings-group-title">Equalizer &amp; Streaming Quality</div>
      <div class="panel" style="margin-bottom:20px;">
        <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:10px; margin-bottom:14px;">
          <div>
            <div class="settings-label">Active Preset: <span style="color:var(--accent-text);">${A.esc(st.eqPreset)}</span></div>
            <div class="settings-desc">Real 6-Band BiquadFilterNode EQ. Use the mobile Equalizer tab for Parametric &amp; Bass/Treble rotary dials.</div>
          </div>
          <select class="select" data-setting="eqPreset">
            ${Object.keys(D.EQ_PRESETS).map((name) => `<option value="${A.esc(name)}" ${st.eqPreset === name ? 'selected' : ''}>${A.esc(name)}</option>`).join('')}
            ${st.eqPreset === 'Custom' ? '<option value="Custom" selected>Custom</option>' : ''}
          </select>
        </div>
        <div class="eq-grid">
          ${D.EQ_LABELS.map((label, idx) => `
            <div class="eq-band">
              <span class="eq-band-db" data-eq-val="${idx}">${st.eqBands[idx] > 0 ? '+' : ''}${Number(st.eqBands[idx]).toFixed(1)} dB</span>
              <input type="range" min="-12" max="12" step="0.5" value="${st.eqBands[idx]}" data-eq-band="${idx}" aria-label="${label} equalizer band" />
              <span class="eq-band-hz">${label}</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    const queuedNotice = (title, desc) => `
      <div class="settings-group-title">${A.esc(title)}</div>
      <div class="settings-group">
        <div class="settings-row">
          <div>
            <div class="settings-label">Scheduled Next Section</div>
            <div class="settings-desc">${A.esc(desc)}</div>
          </div>
          <span class="badge badge-neutral">Next Phase</span>
        </div>
      </div>
    `;

    const aboutHtml = `
      <div class="settings-group-title">About Cadence</div>
      <div class="settings-group">
        <div class="settings-row">
          <div>
            <div class="settings-label">Cadence Music Player (Web / PWA)</div>
            <div class="settings-desc">Version 1.7 • Dual-Deck Equal-Power Crossfade • Poweramp v3 Mobile UI • Apple Music PC Shell</div>
          </div>
          <button type="button" class="btn btn-ghost btn-sm" style="color:var(--accent-text);" data-action="reset-data">Reset All Data</button>
        </div>
        <div class="settings-row">
          <div>
            <div class="settings-label">Subscription Plan Simulator</div>
            <div class="settings-desc">Toggle between Premium (all features unlocked) and Free Tier simulation.</div>
          </div>
          <div class="pill-row">
            <button type="button" class="btn ${S.isPremium() ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="set-plan" data-value="premium">Premium</button>
            <button type="button" class="btn ${!S.isPremium() ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="set-plan" data-value="free">Free</button>
          </div>
        </div>
      </div>
    `;

    return `
      <div class="page-header">
        <div>
          <h1 class="page-title">Settings</h1>
          <p class="page-subtitle">Searchable sections • Every active control works live &amp; persists after reload</p>
        </div>
      </div>

      <div style="max-width:820px;">
        <div style="position:relative; margin-bottom:14px;">
          <span style="position:absolute; left:12px; top:50%; transform:translateY(-50%); color:var(--text-tertiary); pointer-events:none;">${A.icon('search', 16)}</span>
          <input id="settings-search-input" type="search" class="input" style="padding-left:38px; height:40px;" placeholder="Search settings (e.g. fade, font, wallpaper, replay gain, wake lock)..." value="${A.esc(st.settingsSearch || '')}" />
        </div>

        ${!q ? `
          <div class="pill-row" style="margin-bottom:18px; overflow-x:auto; flex-wrap:nowrap; padding-bottom:4px;">
            ${sections.map((s) => `
              <button type="button" class="filter-pill ${activeSec === s.id ? 'is-active' : ''}" data-action="set-settings-section" data-section="${s.id}">${A.esc(s.label)}</button>
            `).join('')}
          </div>
        ` : ''}

        ${show('look') ? lookHtml : ''}
        ${show('audio') ? audioHtml : ''}
        ${show('viz') ? queuedNotice('Visualization', 'No placeholder switches added yet — ready to build real WebGL/Canvas visualizer preset controls next.') : ''}
        ${show('bg') ? queuedNotice('Background', 'Gradient strength, blur, and list background sliders are queued right after Audio & Look and feel verification.') : ''}
        ${show('art') ? queuedNotice('Album art', 'Art cache manager, local cover override, and aspect controls are queued next.') : ''}
        ${show('library') ? queuedNotice('Library', 'Use the Library screen to import local files; folder rescan, track duration filters, and playlist JSON export/import are queued next.') : ''}
        ${show('headset') ? queuedNotice('Headset and Bluetooth', 'Hardware wired/Bluetooth button remapping and beep/vibrate require native Android APIs.') : ''}
        ${show('lock') ? queuedNotice('Lock screen', 'System lock screen window flags and direct unlock require native Android APIs.') : ''}
        ${show('misc') ? queuedNotice('Misc', 'Shizuku/ADB volume-key skip and Android-only Wake Lock extras require native Android APIs.') : ''}
        ${show('about') ? aboutHtml : ''}
      </div>
    `;
  }

  function renderMainView() {
    const st = S.state;
    const PA = global.CadencePoweramp;
    const isMob = PA && PA.isMobileLayout();

    // Toggle dark EQ canvas background in mobile Poweramp mode
    const mc = document.querySelector('.main-column');
    if (mc) mc.classList.toggle('is-eq-bg', Boolean(isMob && st.view === 'eq'));

    if (st.view === 'eq') {
      return PA ? PA.renderEqualizer() : viewSettings();
    }
    if (isMob && st.view === 'library' && !st.libraryCategory) {
      return PA.renderLibraryHome();
    }

    switch (st.view) {
      case 'browse': return viewBrowse();
      case 'search': return viewSearch();
      case 'dj': return viewAiDj();
      case 'podcasts': return viewPodcasts();
      case 'concerts': return viewConcerts();
      case 'library': return `${isMob && st.libraryCategory ? `<div style="margin-bottom:10px;"><button type="button" class="btn btn-ghost btn-sm" data-action="pa-open-lib-cat" data-cat="">${A.icon('chevronLeft', 16)} Library</button></div>` : ''}${viewLibrary()}`;
      case 'playlist': return viewPlaylist(st.viewParam);
      case 'album': return viewAlbum(st.viewParam);
      case 'artist': return viewArtist(st.viewParam);
      case 'stats': return viewStats();
      case 'settings': return viewSettings();
      case 'home':
      default:
        return isMob && !st.libraryCategory ? PA.renderLibraryHome() : viewHome();
    }
  }

  global.CadenceViews = { renderMainView, trackPalette, trackArtistLabel, trackAlbumLabel, eqBarsHtml };
})(window);
