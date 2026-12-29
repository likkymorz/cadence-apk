/* ==========================================================================
   Cadence Artwork & Crisp Icon Library (Zero external dependencies)
   Generates editorial, minimalist, geometric album covers and SF-style icons.
   ========================================================================== */
(function (global) {
  'use strict';

  const ICONS = {
    home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6h-5v6H4a1 1 0 0 1-1-1z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" fill="none"/>',
    browse: '<rect x="3" y="3" width="7.5" height="7.5" rx="2" stroke="currentColor" stroke-width="1.8" fill="none"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="2" stroke="currentColor" stroke-width="1.8" fill="none"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2" stroke="currentColor" stroke-width="1.8" fill="none"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2" stroke="currentColor" stroke-width="1.8" fill="none"/>',
    search: '<circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="1.9" fill="none"/><path d="m20 20-3.8-3.8" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>',
    dj: '<path d="M4 12v-2a8 8 0 0 1 16 0v2" stroke="currentColor" stroke-width="1.8" fill="none"/><rect x="3" y="12" width="4" height="7" rx="2" stroke="currentColor" stroke-width="1.8" fill="none"/><rect x="17" y="12" width="4" height="7" rx="2" stroke="currentColor" stroke-width="1.8" fill="none"/><path d="M12 18v3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    radio: '<circle cx="12" cy="12" r="2.2" fill="currentColor"/><path d="M7.8 16.2a6 6 0 0 1 0-8.4M16.2 7.8a6 6 0 0 1 0 8.4M5 19a10 10 0 0 1 0-14M19 5a10 10 0 0 1 0 14" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" fill="none"/>',
    podcasts: '<rect x="9" y="3" width="6" height="11" rx="3" stroke="currentColor" stroke-width="1.8" fill="none"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M9 21h6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"/>',
    concerts: '<path d="M4 9V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3a2 2 0 0 0 0 6v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-3a2 2 0 0 0 0-6Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" fill="none"/><path d="M14 4v16" stroke="currentColor" stroke-width="1.6" stroke-dasharray="2.5 2.5"/>',
    library: '<path d="M5 19V5M10 19V7M15 19V9l4 2v8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
    songs: '<path d="M9 18V6l11-2v12" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="6.5" cy="18" r="2.5" stroke="currentColor" stroke-width="1.8" fill="none"/><circle cx="17.5" cy="16" r="2.5" stroke="currentColor" stroke-width="1.8" fill="none"/>',
    albums: '<circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="1.8" fill="none"/><circle cx="12" cy="12" r="2.3" stroke="currentColor" stroke-width="1.8" fill="none"/>',
    artists: '<circle cx="12" cy="8" r="3.6" stroke="currentColor" stroke-width="1.8" fill="none"/><path d="M5 20a7 7 0 0 1 14 0" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"/>',
    playlist: '<path d="M4 6h12M4 12h12M4 18h7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M17 19V11l4 1.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="15.5" cy="19" r="1.5" fill="currentColor"/>',
    heart: '<path d="M12 20s-7.5-4.7-9.1-9.1C1.7 7.6 3.9 4.5 7.2 4.5c2 0 3.5 1 4.8 2.6 1.3-1.6 2.8-2.6 4.8-2.6 3.3 0 5.5 3.1 4.3 6.4C19.5 15.3 12 20 12 20Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" fill="none"/>',
    heartFill: '<path d="M12 20s-7.5-4.7-9.1-9.1C1.7 7.6 3.9 4.5 7.2 4.5c2 0 3.5 1 4.8 2.6 1.3-1.6 2.8-2.6 4.8-2.6 3.3 0 5.5 3.1 4.3 6.4C19.5 15.3 12 20 12 20Z" fill="currentColor"/>',
    stats: '<path d="M5 20v-7M10 20V5M15 20v-9M20 20v-4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    settings: '<circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="1.8" fill="none"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H9a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" fill="none"/>',
    play: '<path d="M7 5.2v13.6a.8.8 0 0 0 1.2.7l11-6.8a.8.8 0 0 0 0-1.4l-11-6.8A.8.8 0 0 0 7 5.2Z" fill="currentColor"/>',
    pause: '<rect x="6.5" y="4.5" width="4" height="15" rx="1.2" fill="currentColor"/><rect x="13.5" y="4.5" width="4" height="15" rx="1.2" fill="currentColor"/>',
    prev: '<path d="M6 5v14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M18.5 5.6v12.8a.7.7 0 0 1-1.1.6L8.7 12.6a.7.7 0 0 1 0-1.2l8.7-6.4a.7.7 0 0 1 1.1.6Z" fill="currentColor"/>',
    next: '<path d="M18 5v14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M5.5 5.6v12.8a.7.7 0 0 0 1.1.6l8.7-6.4a.7.7 0 0 0 0-1.2L6.6 5a.7.7 0 0 0-1.1.6Z" fill="currentColor"/>',
    shuffle: '<path d="M16 4h4v4M4 20 20 4M20 16v4h-4M14.5 14.5 20 20M4 4l5.5 5.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
    repeat: '<path d="m17 3 3 3-3 3M4 11V9a3 3 0 0 1 3-3h13M7 21l-3-3 3-3M20 13v2a3 3 0 0 1-3 3H4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
    volume: '<path d="M11 5 6 9H3v6h3l5 4V5Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" fill="none"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.8a9 9 0 0 1 0 12.4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"/>',
    mute: '<path d="M11 5 6 9H3v6h3l5 4V5Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" fill="none"/><path d="m16 9 5 6M21 9l-5 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    lyrics: '<path d="M5 6h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-6l-4 3.5V17H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" fill="none"/><path d="M7.5 10h9M7.5 13h5.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
    queue: '<path d="M4 6h16M4 12h16M4 18h10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="18" cy="18" r="2" fill="currentColor"/>',
    friends: '<circle cx="9" cy="8" r="3" stroke="currentColor" stroke-width="1.8" fill="none"/><path d="M3 19a6 6 0 0 1 12 0" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"/><circle cx="17" cy="9.5" r="2.3" stroke="currentColor" stroke-width="1.7" fill="none"/><path d="M16.5 19a4.5 4.5 0 0 1 4.5-4.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" fill="none"/>',
    device: '<rect x="3" y="4" width="13" height="10" rx="1.8" stroke="currentColor" stroke-width="1.8" fill="none"/><path d="M2 18h12" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><rect x="16" y="10" width="5" height="9" rx="1.2" stroke="currentColor" stroke-width="1.8" fill="var(--bg-canvas)"/>',
    download: '<path d="M12 4v11m0 0-4-4m4 4 4-4M5 19h14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
    plus: '<path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    close: '<path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    trash: '<path d="M4 7h16M9 7V4.5h6V7M7 7l1 13h8l1-13" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
    edit: '<path d="M4 20h4l10.5-10.5a2 2 0 0 0-2.8-2.8L5 17.2V20Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" fill="none"/>',
    share: '<circle cx="18" cy="5" r="2.5" stroke="currentColor" stroke-width="1.8" fill="none"/><circle cx="6" cy="12" r="2.5" stroke="currentColor" stroke-width="1.8" fill="none"/><circle cx="18" cy="19" r="2.5" stroke="currentColor" stroke-width="1.8" fill="none"/><path d="m8.2 10.8 7.6-4.5M8.2 13.2l7.6 4.5" stroke="currentColor" stroke-width="1.7"/>',
    sun: '<circle cx="12" cy="12" r="4" stroke="currentColor" stroke-width="1.8" fill="none"/><path d="M12 3v2M12 19v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M3 12h2M19 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" fill="none"/>',
    phone: '<rect x="7" y="2.8" width="10" height="18.4" rx="2.4" stroke="currentColor" stroke-width="1.8" fill="none"/><path d="M10.5 18h3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    desktop: '<rect x="3" y="4" width="18" height="12.5" rx="2" stroke="currentColor" stroke-width="1.8" fill="none"/><path d="M8 20h8M12 16.5V20" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    upload: '<path d="M12 16V4m0 0-4 4m4-4 4 4M5 19h14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
    timer: '<circle cx="12" cy="13" r="7.5" stroke="currentColor" stroke-width="1.8" fill="none"/><path d="M12 9v4l2.5 1.5M9.5 3h5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    spark: '<path d="m12 3 1.9 5.3L19 10.2l-5.1 1.9L12 17.4l-1.9-5.3L5 10.2l5.1-1.9L12 3Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" fill="none"/>',
    eq: '<path d="M6 19V5M12 19V5M18 19V5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" opacity=".35"/><circle cx="6" cy="9" r="2.2" fill="currentColor"/><circle cx="12" cy="15" r="2.2" fill="currentColor"/><circle cx="18" cy="7" r="2.2" fill="currentColor"/>',
    chevronDown: '<path d="m6 9 6 6 6-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
    chevronUp: '<path d="m6 15 6-6 6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
    chevronLeft: '<path d="m15 6-6 6 6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
    expand: '<path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
    offline: '<path d="M2 8.5a15 15 0 0 1 20 0M5.5 12.2a10 10 0 0 1 13 0M9 16a5 5 0 0 1 6 0" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"/><path d="M4 4l16 16" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    jam: '<circle cx="8" cy="9" r="3" stroke="currentColor" stroke-width="1.8" fill="none"/><circle cx="16.5" cy="9" r="3" stroke="currentColor" stroke-width="1.8" fill="none"/><path d="M2.5 19a5.5 5.5 0 0 1 11 0M11 19a5.5 5.5 0 0 1 10.5-1.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"/>',
    folder: '<path d="M3 7a2 2 0 0 1 2-2h4.2l2 2H19a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" fill="none"/>'
  };

  function icon(name, size) {
    const s = size || 18;
    const body = ICONS[name] || ICONS.songs;
    return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;
  }

  function hashStr(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h);
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* Crisp editorial geometric SVG cover art — 100% solid layered art, zero blur */
  function coverSvg(seed, opts) {
    const o = opts || {};
    const p1 = o.bg || '#1C1C22';
    const p2 = o.a1 || '#FA243C';
    const p3 = o.a2 || '#F4F4F6';
    const style = o.style != null ? o.style : hashStr(String(seed)) % 6;
    const wide = !!o.wide;
    const label = o.label ? esc(o.label.toUpperCase().slice(0, wide ? 26 : 18)) : '';
    const sub = o.sub ? esc(o.sub.slice(0, wide ? 40 : 22)) : '';
    const vb = wide ? '0 0 640 360' : '0 0 320 320';
    const w = wide ? 640 : 320;
    const h = wide ? 360 : 320;

    let motif = '';
    if (style === 0) {
      // Bauhaus overlapping circles (shifted right on wide hero cards to keep text crisp)
      motif = wide ? `
        <circle cx="${w * 0.78}" cy="${h * 0.44}" r="${h * 0.38}" fill="${p2}"/>
        <circle cx="${w * 0.56}" cy="${h * 0.64}" r="${h * 0.24}" fill="${p3}" opacity="0.95"/>
        <rect x="28" y="96" width="84" height="6" rx="3" fill="${p3}" opacity="0.9"/>
      ` : `
        <circle cx="${w * 0.68}" cy="${h * 0.36}" r="${h * 0.38}" fill="${p2}"/>
        <circle cx="${w * 0.36}" cy="${h * 0.62}" r="${h * 0.28}" fill="${p3}" opacity="0.92"/>
        <rect x="${w * 0.14}" y="${h * 0.14}" width="${w * 0.24}" height="${h * 0.06}" fill="${p3}"/>
      `;
    } else if (style === 1) {
      // Acoustic vinyl rings
      const cx = wide ? w * 0.7 : w * 0.5;
      const cy = h * 0.5;
      motif = `
        <circle cx="${cx}" cy="${cy}" r="${h * 0.44}" fill="${p2}"/>
        <circle cx="${cx}" cy="${cy}" r="${h * 0.33}" fill="none" stroke="${p1}" stroke-width="6"/>
        <circle cx="${cx}" cy="${cy}" r="${h * 0.22}" fill="none" stroke="${p3}" stroke-width="4" opacity="0.75"/>
        <circle cx="${cx}" cy="${cy}" r="${h * 0.09}" fill="${p3}"/>
      `;
    } else if (style === 2) {
      // Diagonal editorial ribbons (shifted cleanly away from wide hero text)
      motif = wide ? `
        <polygon points="${w * 0.44},${h} ${w * 0.68},0 ${w},0 ${w * 0.76},${h}" fill="${p2}"/>
        <polygon points="${w * 0.72},${h} ${w * 0.96},0 ${w},0 ${w},${h}" fill="${p3}" opacity="0.9"/>
        <rect x="28" y="96" width="64" height="6" rx="3" fill="${p2}"/>
      ` : `
        <polygon points="0,${h} ${w * 0.58},0 ${w},0 ${w * 0.42},${h}" fill="${p2}"/>
        <polygon points="${w * 0.48},${h} ${w * 0.92},0 ${w},0 ${w},${h}" fill="${p3}" opacity="0.86"/>
        <circle cx="${w * 0.22}" cy="${h * 0.28}" r="${h * 0.1}" fill="${p3}"/>
      `;
    } else if (style === 3) {
      // Minimalist soundwave pillars
      const bars = wide ? 12 : 8;
      const bw = Math.floor((w * 0.72) / bars);
      const gap = Math.floor(bw * 0.34);
      const seedH = hashStr(String(seed));
      let barsSvg = '';
      for (let i = 0; i < bars; i++) {
        const bh = h * (0.22 + (((seedH >> (i % 16)) + i * 37) % 52) / 100);
        const bx = w * 0.14 + i * bw;
        const by = (h - bh) / 2;
        barsSvg += `<rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${(bw - gap).toFixed(1)}" height="${bh.toFixed(1)}" rx="${((bw - gap) / 2).toFixed(1)}" fill="${i % 2 === 0 ? p2 : p3}"/>`;
      }
      motif = barsSvg;
    } else if (style === 4) {
      // Modern sun & horizon
      motif = `
        <circle cx="${w * 0.5}" cy="${h * 0.48}" r="${h * 0.29}" fill="${p2}"/>
        <rect x="0" y="${h * 0.58}" width="${w}" height="${h * 0.42}" fill="${p3}"/>
        <rect x="${w * 0.14}" y="${h * 0.68}" width="${w * 0.72}" height="5" fill="${p1}"/>
        <rect x="${w * 0.22}" y="${h * 0.76}" width="${w * 0.56}" height="5" fill="${p1}" opacity="0.55"/>
      `;
    } else {
      // Swiss typographic grid blocks
      motif = `
        <rect x="${w * 0.08}" y="${h * 0.1}" width="${w * 0.4}" height="${h * 0.4}" rx="8" fill="${p2}"/>
        <rect x="${w * 0.52}" y="${h * 0.1}" width="${w * 0.4}" height="${h * 0.18}" rx="8" fill="${p3}"/>
        <rect x="${w * 0.52}" y="${h * 0.32}" width="${w * 0.4}" height="${h * 0.56}" rx="8" fill="${p3}" opacity="0.22"/>
        <circle cx="${w * 0.28}" cy="${h * 0.72}" r="${h * 0.16}" fill="${p3}"/>
      `;
    }

    const titleSvg = label
      ? `<text x="${wide ? 28 : 20}" y="${wide ? 54 : 38}" fill="#FFFFFF" font-family="-apple-system, BlinkMacSystemFont, Segoe UI, sans-serif" font-size="${wide ? 24 : 18}" font-weight="800" letter-spacing="0.02em">${label}</text>`
      : '';
    const subSvg = sub && wide
      ? `<text x="28" y="80" fill="#FFFFFF" opacity="0.82" font-family="-apple-system, BlinkMacSystemFont, Segoe UI, sans-serif" font-size="15" font-weight="600">${sub}</text>`
      : '';

    return `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(o.alt || label || 'Cover artwork')}">
      <rect width="${w}" height="${h}" fill="${p1}"/>
      ${motif}
      ${titleSvg}
      ${subSvg}
    </svg>`;
  }

  global.CadenceArt = { icon, coverSvg, esc, hashStr };
})(window);
