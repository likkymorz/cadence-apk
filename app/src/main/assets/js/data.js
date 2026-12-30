/* ==========================================================================
   Cadence Curated Catalog Data
   18 Original tracks with rich musical metadata, chord progressions, and
   exact time-synced lyrics; artists, albums, playlists, podcasts, concerts,
   friend activity, connect devices, EQ presets, and AI DJ segments.
   ========================================================================== */
(function (global) {
  'use strict';

  const ARTISTS = [
    {
      id: 'art-soren',
      name: 'Soren Halvorsen',
      monthlyListeners: '8,420,910',
      followers: 1940200,
      genre: 'Indie Electronic',
      city: 'Oslo',
      verified: true,
      bio: 'Oslo-based producer and multi-instrumentalist blending analog synthesizers, warm upright piano, and crisp downtempo drums.',
      palette: { bg: '#16202A', a1: '#FA243C', a2: '#E9ECEF', style: 0 }
    },
    {
      id: 'art-mila',
      name: 'Mila Navarro',
      monthlyListeners: '14,105,320',
      followers: 3820100,
      genre: 'Alt R&B',
      city: 'Madrid',
      verified: true,
      bio: 'Vocalist and songwriter crafting midnight R&B grooves with intimate falsetto harmonies and velvet Rhodes chords.',
      palette: { bg: '#2C1520', a1: '#FF6B6B', a2: '#FDE8CD', style: 1 }
    },
    {
      id: 'art-harbor',
      name: 'Harbor & Pine',
      monthlyListeners: '5,290,400',
      followers: 980450,
      genre: 'Indie Folk',
      city: 'Portland',
      verified: true,
      bio: 'Acoustic duo recording late-autumn ballads on tape in a cedar cabin overlooking the Pacific Northwest.',
      palette: { bg: '#1A2D24', a1: '#E07A5F', a2: '#F2CC8F', style: 4 }
    },
    {
      id: 'art-kenji',
      name: 'Kenji Takahashi',
      monthlyListeners: '6,880,150',
      followers: 1412000,
      genre: 'Lo-Fi Jazz',
      city: 'Tokyo',
      verified: true,
      bio: 'Shibuya beatmaker and jazz pianist fusing dusty vinyl textures, warm Rhodes seventh chords, and late-night city ambience.',
      palette: { bg: '#1B1C2E', a1: '#4EA1FF', a2: '#F8F9FA', style: 3 }
    },
    {
      id: 'art-clara',
      name: 'Clara Beaumont',
      monthlyListeners: '9,740,800',
      followers: 2630000,
      genre: 'Synth Pop',
      city: 'Paris',
      verified: true,
      bio: 'Modern French synth-pop architect known for shimmering arpeggios, punchy drum machines, and widescreen choruses.',
      palette: { bg: '#241436', a1: '#FF375F', a2: '#C8E7FF', style: 2 }
    },
    {
      id: 'art-tomas',
      name: 'Tomas Sterling',
      monthlyListeners: '11,230,500',
      followers: 2945000,
      genre: 'Modern Classical',
      city: 'London',
      verified: true,
      bio: 'Composer writing felt-piano miniatures and cinematic string arrangements for quiet focus and film scores.',
      palette: { bg: '#1F1E1C', a1: '#D4A373', a2: '#FAEDCD', style: 5 }
    }
  ];

  const ALBUMS = [
    {
      id: 'alb-static',
      title: 'Static & Sunlight',
      artistId: 'art-soren',
      year: 2026,
      genre: 'Indie Electronic',
      lossless: true,
      atmos: true,
      label: 'Fjord Audio',
      palette: { bg: '#152230', a1: '#FA243C', a2: '#F1F5F9', style: 0 }
    },
    {
      id: 'alb-velvet',
      title: 'After Midnight Hours',
      artistId: 'art-mila',
      year: 2026,
      genre: 'Alt R&B',
      lossless: true,
      atmos: true,
      label: 'Sol Records',
      palette: { bg: '#2D132C', a1: '#EE4540', a2: '#FBE8A6', style: 1 }
    },
    {
      id: 'alb-timber',
      title: 'Cedar & Fog',
      artistId: 'art-harbor',
      year: 2025,
      genre: 'Indie Folk',
      lossless: true,
      atmos: false,
      label: 'Northwind Tape Co.',
      palette: { bg: '#1B3A2F', a1: '#E07A5F', a2: '#F4F1DE', style: 4 }
    },
    {
      id: 'alb-rain',
      title: 'Rain Over Shimokitazawa',
      artistId: 'art-kenji',
      year: 2025,
      genre: 'Lo-Fi Jazz',
      lossless: true,
      atmos: false,
      label: 'Kissa Beats',
      palette: { bg: '#19223B', a1: '#3B82F6', a2: '#FDE68A', style: 3 }
    },
    {
      id: 'alb-neon',
      title: 'Electric Boulevard',
      artistId: 'art-clara',
      year: 2026,
      genre: 'Synth Pop',
      lossless: true,
      atmos: true,
      label: 'Maison Wave',
      palette: { bg: '#261447', a1: '#FF3864', a2: '#7DF9FF', style: 2 }
    },
    {
      id: 'alb-felt',
      title: 'Still Rooms',
      artistId: 'art-tomas',
      year: 2024,
      genre: 'Modern Classical',
      lossless: true,
      atmos: true,
      label: 'Albion Works',
      palette: { bg: '#23201E', a1: '#C9935B', a2: '#EFE8DC', style: 5 }
    }
  ];

  function buildLyrics(lines, duration) {
    const step = (duration - 14) / lines.length;
    return lines.map((text, idx) => ({
      time: Math.max(0, Math.round(idx * step * 10) / 10),
      text
    }));
  }

  const TRACKS = [
    {
      id: 'trk-01', title: 'Northern Signal', artistId: 'art-soren', albumId: 'alb-static',
      duration: 214, plays: '42,190,440', bpm: 108, genre: 'Indie Electronic', explicit: false,
      lossless: true, atmos: true, mood: 'Focus', key: 'Cmaj', rootFreq: 261.63,
      chords: [[0, 4, 7, 11], [9, 12, 16, 19], [5, 9, 12, 16], [7, 11, 14, 17]],
      lyrics: buildLyrics([
        'Morning breaks across the harbor line',
        'Every window hums a quiet sign',
        'Static clears before the traffic wakes',
        'Tracing rhythms through the morning haze',
        'Hold the dial right where the sunlight stays',
        'We can drift beyond the rushing days',
        'Every pulse returns a gentle glow',
        'Keep it steady as the currents flow',
        'Northern signal calling from the blue',
        'Every open road leads back to you'
      ], 214)
    },
    {
      id: 'trk-02', title: 'Amber Glass', artistId: 'art-soren', albumId: 'alb-static',
      duration: 198, plays: '28,440,112', bpm: 116, genre: 'Indie Electronic', explicit: false,
      lossless: true, atmos: true, mood: 'Energy', key: 'Amin', rootFreq: 220.0,
      chords: [[0, 3, 7, 10], [8, 12, 15, 19], [3, 7, 10, 14], [5, 8, 12, 15]],
      lyrics: buildLyrics([
        'City lanterns pouring amber light',
        'Silver footsteps echoing tonight',
        'Turn the stereo a little higher',
        'Feel the bassline lift the quiet wire',
        'Shadow dancing on the avenue',
        'Nothing left to rush or undo',
        'Hold this chord until the skyline bends',
        'Where the evening stops and dawn begins'
      ], 198)
    },
    {
      id: 'trk-03', title: 'Paper Clouds', artistId: 'art-soren', albumId: 'alb-static',
      duration: 236, plays: '19,880,900', bpm: 96, genre: 'Indie Electronic', explicit: false,
      lossless: true, atmos: false, mood: 'Chill', key: 'Fmaj', rootFreq: 174.61,
      chords: [[0, 4, 7, 11], [2, 5, 9, 12], [9, 12, 16, 19], [7, 10, 14, 17]],
      lyrics: buildLyrics([
        'Folding paper clouds along the sill',
        'Watching quiet rain come down the hill',
        'Slow the clock and let the tape unwind',
        'Leave the heavy noise a mile behind',
        'Soft piano falling note by note',
        'Every whispered melody afloat',
        'In the hush we hear what stays the same',
        'Warm as cedar smoke and window rain'
      ], 236)
    },
    {
      id: 'trk-04', title: 'Velvet Hour', artistId: 'art-mila', albumId: 'alb-velvet',
      duration: 205, plays: '86,214,300', bpm: 92, genre: 'Alt R&B', explicit: true,
      lossless: true, atmos: true, mood: 'Night', key: 'Ebmaj', rootFreq: 155.56,
      chords: [[0, 4, 7, 11], [5, 8, 12, 15], [9, 12, 16, 19], [7, 11, 14, 17]],
      lyrics: buildLyrics([
        'Midnight settles softly on the floor',
        'Leave your coat beside the hallway door',
        'Candle flicker painting golden lines',
        'Slowly moving past the warning signs',
        'Tell me what you kept beneath your breath',
        'Every single word I never guessed',
        'Velvet hour keeps the room awake',
        'Promise not a single pause to break',
        'Stay until the morning finds our hands',
        'Moving quiet like the shifting sands'
      ], 205)
    },
    {
      id: 'trk-05', title: 'Rosewater', artistId: 'art-mila', albumId: 'alb-velvet',
      duration: 189, plays: '61,004,120', bpm: 98, genre: 'Alt R&B', explicit: false,
      lossless: true, atmos: true, mood: 'Chill', key: 'Dmin', rootFreq: 146.83,
      chords: [[0, 3, 7, 10], [5, 9, 12, 16], [10, 14, 17, 21], [7, 10, 14, 17]],
      lyrics: buildLyrics([
        'Rosewater cool against the summer heat',
        'Barefoot pacing down the quiet street',
        'Soft vinyl spinning on the living rug',
        'Every chorus feels like coming up',
        'Do not hurry when the night is young',
        'Half the sweetest melodies unsung',
        'Keep me close beneath the balcony',
        'Listening to the rhythm of the sea'
      ], 189)
    },
    {
      id: 'trk-06', title: 'Red Light Slow', artistId: 'art-mila', albumId: 'alb-velvet',
      duration: 221, plays: '37,910,004', bpm: 88, genre: 'Alt R&B', explicit: true,
      lossless: true, atmos: true, mood: 'Night', key: 'Bbmaj', rootFreq: 233.08,
      chords: [[0, 4, 7, 11], [9, 12, 15, 19], [5, 9, 12, 16], [7, 10, 14, 17]],
      lyrics: buildLyrics([
        'Red light burning on the boulevard',
        'Every turn was never half as hard',
        'Dashboard glowing in the drizzle haze',
        'Laughing through the long familiar maze',
        'No direction needed when you drive',
        'Every quiet signal feels alive',
        'Keep the window cracked to catch the breeze',
        'Rolling slow beneath the avenue trees'
      ], 221)
    },
    {
      id: 'trk-07', title: 'Pinecone Waltz', artistId: 'art-harbor', albumId: 'alb-timber',
      duration: 212, plays: '24,112,880', bpm: 84, genre: 'Indie Folk', explicit: false,
      lossless: true, atmos: false, mood: 'Chill', key: 'Gmaj', rootFreq: 196.0,
      chords: [[0, 4, 7, 11], [7, 11, 14, 17], [9, 12, 16, 19], [5, 9, 12, 16]],
      lyrics: buildLyrics([
        'Gravel singing underneath our boots',
        'Autumn breathing deep into the roots',
        'Kettle whistling on the iron stove',
        'Postcards tucked beside the maple grove',
        'Three soft chords upon an aging pine',
        'Hold the chorus till the rafters shine',
        'Far beyond the noisy avenue',
        'Every quiet trail returns to you'
      ], 212)
    },
    {
      id: 'trk-08', title: 'Lantern Creek', artistId: 'art-harbor', albumId: 'alb-timber',
      duration: 244, plays: '18,650,200', bpm: 78, genre: 'Indie Folk', explicit: false,
      lossless: true, atmos: false, mood: 'Focus', key: 'Cmaj', rootFreq: 130.81,
      chords: [[0, 4, 7, 12], [5, 9, 12, 16], [7, 11, 14, 17], [0, 4, 7, 11]],
      lyrics: buildLyrics([
        'Lanterns floating past the cedar bend',
        'Letters folded that I meant to send',
        'Mist arises off the shallow stone',
        'Quiet water carries me back home',
        'When the winter draws a silver line',
        'Leave a glowing candle by the pine',
        'We will meet again when rivers thaw',
        'Walking softly through the cedar draw'
      ], 244)
    },
    {
      id: 'trk-09', title: 'October Porch', artistId: 'art-harbor', albumId: 'alb-timber',
      duration: 196, plays: '15,490,710', bpm: 86, genre: 'Indie Folk', explicit: false,
      lossless: true, atmos: false, mood: 'Chill', key: 'Dmaj', rootFreq: 146.83,
      chords: [[0, 4, 7, 11], [9, 12, 16, 19], [5, 9, 12, 16], [7, 11, 14, 17]],
      lyrics: buildLyrics([
        'Woolen blanket on the wooden swing',
        'Listening to the quiet sparrows sing',
        'Coffee fading cool inside my cup',
        'Watch the crimson hills begin to light up',
        'No one needs to fill the quiet air',
        'Every word we need is already there'
      ], 196)
    },
    {
      id: 'trk-10', title: 'Konbini Coffee', artistId: 'art-kenji', albumId: 'alb-rain',
      duration: 174, plays: '33,401,550', bpm: 82, genre: 'Lo-Fi Jazz', explicit: false,
      lossless: true, atmos: false, mood: 'Focus', key: 'Emin', rootFreq: 164.81,
      chords: [[0, 3, 7, 10], [5, 8, 12, 15], [3, 7, 10, 14], [10, 14, 17, 21]],
      lyrics: buildLyrics([
        '[Instrumental Jazz Rhodes Intro]',
        'Warm rain tapping on the awning blue',
        'Steaming cup at half past two',
        'Distant chime across the crossing gate',
        'Notebook open on the corner plate',
        '[Vinyl Crackles & Rhodes Solo]',
        'City hums a mellow seven chord',
        'Quiet pages waiting to be stored'
      ], 174)
    },
    {
      id: 'trk-11', title: 'Subway Window', artistId: 'art-kenji', albumId: 'alb-rain',
      duration: 186, plays: '27,820,400', bpm: 86, genre: 'Lo-Fi Jazz', explicit: false,
      lossless: true, atmos: false, mood: 'Focus', key: 'Amaj', rootFreq: 220.0,
      chords: [[0, 4, 7, 11], [2, 5, 9, 12], [4, 7, 11, 14], [9, 12, 16, 19]],
      lyrics: buildLyrics([
        '[Soft Brush Snare & Bass]',
        'Neon reflections sliding down the glass',
        'Counting quiet stations as they pass',
        'Headphones tuned to warm electric keys',
        'Drifting softly over autumn breeze',
        '[Electric Piano Outro]'
      ], 186)
    },
    {
      id: 'trk-12', title: 'Late Vinyl', artistId: 'art-kenji', albumId: 'alb-rain',
      duration: 202, plays: '21,340,980', bpm: 76, genre: 'Lo-Fi Jazz', explicit: false,
      lossless: true, atmos: false, mood: 'Night', key: 'Fmin', rootFreq: 174.61,
      chords: [[0, 3, 7, 10], [8, 12, 15, 19], [3, 7, 10, 14], [5, 8, 12, 15]],
      lyrics: buildLyrics([
        '[Dusty Needle Drop]',
        'Drop the arm upon the final track',
        'Every quiet memory comes back',
        'Moonlight pooling near the turntable lamp',
        'Evening air feels crisp and lightly damp',
        '[Fading Lo-Fi Chords]'
      ], 202)
    },
    {
      id: 'trk-13', title: 'Electric Boulevard', artistId: 'art-clara', albumId: 'alb-neon',
      duration: 208, plays: '94,552,180', bpm: 124, genre: 'Synth Pop', explicit: false,
      lossless: true, atmos: true, mood: 'Energy', key: 'Cmaj', rootFreq: 261.63,
      chords: [[0, 4, 7, 11], [7, 11, 14, 17], [9, 12, 16, 19], [5, 9, 12, 16]],
      lyrics: buildLyrics([
        'Turn the neon brighter down the street',
        'Every skyline pulses with the beat',
        'Silver jackets flashing in the rain',
        'Catch the spark before we catch the train',
        'Hands up high along the boulevard',
        'Dancing fast has never felt so hard',
        'Run the chorus back one more time',
        'Chasing starlight past the finish line',
        'Electric glow across your silhouette',
        'This is one night we will not forget'
      ], 208)
    },
    {
      id: 'trk-14', title: 'Mirrorball Taxi', artistId: 'art-clara', albumId: 'alb-neon',
      duration: 194, plays: '58,104,770', bpm: 120, genre: 'Synth Pop', explicit: false,
      lossless: true, atmos: true, mood: 'Party', key: 'Gmaj', rootFreq: 196.0,
      chords: [[0, 4, 7, 11], [5, 9, 12, 16], [9, 12, 16, 19], [7, 11, 14, 17]],
      lyrics: buildLyrics([
        'Mirrorball shadows spinning on the hood',
        'Midnight in the city feels so good',
        'Dial up the synth until the glass vibrates',
        'No one checks the hour at the subway gates',
        'Keep the bassdrum knocking left and right',
        'Paris wakes inside a flash of light'
      ], 194)
    },
    {
      id: 'trk-15', title: 'Satellite Kiss', artistId: 'art-clara', albumId: 'alb-neon',
      duration: 217, plays: '44,982,001', bpm: 118, genre: 'Synth Pop', explicit: false,
      lossless: true, atmos: true, mood: 'Energy', key: 'Amin', rootFreq: 220.0,
      chords: [[0, 3, 7, 10], [5, 8, 12, 15], [3, 7, 10, 14], [7, 10, 14, 17]],
      lyrics: buildLyrics([
        'Sending signals past the upper sky',
        'Silver arcs of lightning racing by',
        'Meet me halfway on the radio wave',
        'Every glowing frequency we save',
        'Spinning slowly in a bright orbit',
        'Turn the volume up and live for it'
      ], 217)
    },
    {
      id: 'trk-16', title: 'Morning Felt', artistId: 'art-tomas', albumId: 'alb-felt',
      duration: 256, plays: '39,205,120', bpm: 68, genre: 'Modern Classical', explicit: false,
      lossless: true, atmos: true, mood: 'Focus', key: 'Fmaj', rootFreq: 174.61,
      chords: [[0, 4, 7, 11], [9, 12, 16, 19], [2, 5, 9, 12], [7, 11, 14, 17]],
      lyrics: buildLyrics([
        '[Felt Piano — Movement I]',
        '[Soft Hammer Resonance]',
        '[Cello Enters Gently]',
        '[Harmonic Lift in F Major]',
        '[Closing Cadence — Quiet Room]'
      ], 256)
    },
    {
      id: 'trk-17', title: 'Glass Conservatory', artistId: 'art-tomas', albumId: 'alb-felt',
      duration: 238, plays: '25,670,330', bpm: 72, genre: 'Modern Classical', explicit: false,
      lossless: true, atmos: true, mood: 'Chill', key: 'Cmaj', rootFreq: 261.63,
      chords: [[0, 4, 7, 12], [9, 12, 16, 19], [5, 9, 12, 16], [7, 11, 14, 19]],
      lyrics: buildLyrics([
        '[Solo Upright Piano]',
        '[Arpeggio Drift]',
        '[Mid-Register Swell]',
        '[Warm Resolution]'
      ], 238)
    },
    {
      id: 'trk-18', title: 'Quiet Corridor', artistId: 'art-tomas', albumId: 'alb-felt',
      duration: 218, plays: '19,430,890', bpm: 64, genre: 'Modern Classical', explicit: false,
      lossless: true, atmos: true, mood: 'Night', key: 'Dmin', rootFreq: 146.83,
      chords: [[0, 3, 7, 10], [8, 12, 15, 19], [3, 7, 10, 14], [7, 10, 14, 17]],
      lyrics: buildLyrics([
        '[Intimate Nocturne]',
        '[Soft Pedal Sustain]',
        '[Evening Diminuendo]'
      ], 218)
    }
  ];

  const CURATED_PLAYLISTS = [
    {
      id: 'pl-today-hits',
      name: 'Today’s Editorial Hits',
      description: 'Essential new anthems and crisp pop-electronic cuts, updated daily by Cadence editors.',
      owner: 'Cadence Editorial',
      editorial: true,
      collaborative: false,
      trackIds: ['trk-13', 'trk-04', 'trk-01', 'trk-14', 'trk-05', 'trk-15', 'trk-02'],
      palette: { bg: '#FA243C', a1: '#18181B', a2: '#FFFFFF', style: 0 }
    },
    {
      id: 'pl-discover-weekly',
      name: 'Discover Weekly',
      description: 'Your personalized weekly mixtape of fresh music picked just for your taste.',
      owner: 'Made For You',
      editorial: true,
      collaborative: false,
      trackIds: ['trk-02', 'trk-07', 'trk-10', 'trk-06', 'trk-15', 'trk-17', 'trk-09'],
      palette: { bg: '#162447', a1: '#E43F5A', a2: '#F6F7F8', style: 2 }
    },
    {
      id: 'pl-release-radar',
      name: 'Release Radar',
      description: 'Catch every brand-new drop from the artists you follow plus new singles picked for you.',
      owner: 'Made For You',
      editorial: true,
      collaborative: false,
      trackIds: ['trk-01', 'trk-04', 'trk-13', 'trk-05', 'trk-03', 'trk-14'],
      palette: { bg: '#1C2E2A', a1: '#2CC866', a2: '#F8F9FA', style: 3 }
    },
    {
      id: 'pl-deep-focus',
      name: 'Deep Focus & Flow',
      description: 'Warm lo-fi Rhodes, felt piano, and uncluttered beats engineered for long study and work sessions.',
      owner: 'Cadence Editorial',
      editorial: true,
      collaborative: false,
      trackIds: ['trk-16', 'trk-10', 'trk-11', 'trk-01', 'trk-17', 'trk-08', 'trk-18', 'trk-12'],
      palette: { bg: '#1E293B', a1: '#38BDF8', a2: '#F1F5F9', style: 5 }
    },
    {
      id: 'pl-midnight-velvet',
      name: 'Midnight Velvet',
      description: 'After-hours R&B, dim lamps, and unhurried grooves in Spatial Audio.',
      owner: 'Cadence Editorial',
      editorial: true,
      collaborative: false,
      trackIds: ['trk-04', 'trk-06', 'trk-05', 'trk-12', 'trk-03', 'trk-18'],
      palette: { bg: '#2B1122', a1: '#FF4D6D', a2: '#FDE8CD', style: 1 }
    },
    {
      id: 'pl-daily-1',
      name: 'Daily Mix 1',
      description: 'Soren Halvorsen, Clara Beaumont and shimmering indie electronics.',
      owner: 'Made For You',
      editorial: true,
      collaborative: false,
      trackIds: ['trk-01', 'trk-13', 'trk-02', 'trk-14', 'trk-15', 'trk-03'],
      palette: { bg: '#111827', a1: '#FA243C', a2: '#E5E7EB', style: 4 }
    },
    {
      id: 'pl-daily-2',
      name: 'Daily Mix 2',
      description: 'Mila Navarro, Kenji Takahashi and velvet late-night grooves.',
      owner: 'Made For You',
      editorial: true,
      collaborative: false,
      trackIds: ['trk-04', 'trk-10', 'trk-05', 'trk-11', 'trk-06', 'trk-12'],
      palette: { bg: '#2E1065', a1: '#F472B6', a2: '#F3F4F6', style: 1 }
    },
    {
      id: 'pl-daily-3',
      name: 'Daily Mix 3',
      description: 'Harbor & Pine, Tomas Sterling and warm acoustic minimalism.',
      owner: 'Made For You',
      editorial: true,
      collaborative: false,
      trackIds: ['trk-07', 'trk-16', 'trk-08', 'trk-17', 'trk-09', 'trk-18'],
      palette: { bg: '#143326', a1: '#F59E0B', a2: '#FEF3C7', style: 4 }
    }
  ];

  const PODCASTS = [
    {
      id: 'pod-studio',
      title: 'Tape & Signal',
      host: 'David Lin',
      category: 'Music & Design',
      description: 'Inside the bedrooms, analog studios, and mastering suites shaping modern sound.',
      palette: { bg: '#1A1B25', a1: '#FA243C', a2: '#F1F5F9', style: 3 },
      episodes: [
        { id: 'ep-101', title: 'Why Lossless Audio Actually Matters on Good Headphones', date: 'Dec 18', duration: 2460, trackId: 'trk-01', desc: 'A blind listening test breaking down FLAC vs 320 kbps streaming and dynamic range.' },
        { id: 'ep-102', title: 'Recording Felt Piano in a Cedar Cabin', date: 'Dec 11', duration: 1980, trackId: 'trk-16', desc: 'Tomas Sterling explains microphone placement, room resonance, and quiet imperfections.' }
      ]
    },
    {
      id: 'pod-morning',
      title: 'The Quiet Briefing',
      host: 'Hannah Okafor',
      category: 'Culture & Tech',
      description: 'Ten crisp minutes on technology, design, and creative work every weekday morning.',
      palette: { bg: '#0F2942', a1: '#38BDF8', a2: '#F8FAFC', style: 0 },
      episodes: [
        { id: 'ep-201', title: 'Designing Software Without Visual Clutter', date: 'Dec 19', duration: 840, trackId: 'trk-10', desc: 'Why solid opaque interfaces and clear typography are making a strong comeback.' },
        { id: 'ep-202', title: 'How Independent Labels Build Global Audiences', date: 'Dec 14', duration: 1120, trackId: 'trk-13', desc: 'A look at editorial playlists, lossless releases, and direct fan communities.' }
      ]
    },
    {
      id: 'pod-vinyl',
      title: 'Deep Cuts Monthly',
      host: 'Mateo Ruiz',
      category: 'Audiobook / Essay',
      description: 'Long-form audio essays unpacking classic albums track by track with musical examples.',
      palette: { bg: '#3B1D1A', a1: '#F59E0B', a2: '#FEF3C7', style: 1 },
      episodes: [
        { id: 'ep-301', title: 'Midnight Jazz in Tokyo: The Shibuya Beat Era', date: 'Dec 15', duration: 3120, trackId: 'trk-11', desc: 'From tiny listening bars to global lo-fi focus playlists.' }
      ]
    }
  ];

  const CONCERTS = [
    { id: 'con-1', artistId: 'art-soren', month: 'JAN', day: '14', venue: 'Spectrum Hall', city: 'London', price: 'From $48' },
    { id: 'con-2', artistId: 'art-mila', month: 'JAN', day: '22', venue: 'The Wiltern', city: 'Los Angeles', price: 'From $62' },
    { id: 'con-3', artistId: 'art-clara', month: 'FEB', day: '03', venue: 'Olympia Theatre', city: 'Paris', price: 'From $55' },
    { id: 'con-4', artistId: 'art-harbor', month: 'FEB', day: '18', venue: 'Revolution Hall', city: 'Portland', price: 'From $39' },
    { id: 'con-5', artistId: 'art-kenji', month: 'MAR', day: '06', venue: 'Liquidroom', city: 'Tokyo', price: 'From $44' },
    { id: 'con-6', artistId: 'art-tomas', month: 'MAR', day: '19', venue: 'Barbican Centre', city: 'London', price: 'From $58' }
  ];

  const GENRES = [
    { id: 'Indie Electronic', title: 'Electronic', kicker: 'Pulse & Synth', bg: '#1D4ED8' },
    { id: 'Alt R&B', title: 'Alt R&B', kicker: 'After Hours', bg: '#9D174D' },
    { id: 'Synth Pop', title: 'Synth Pop', kicker: 'Top Charts', bg: '#DC2626' },
    { id: 'Lo-Fi Jazz', title: 'Lo-Fi Jazz', kicker: 'Study Beats', bg: '#3730A3' },
    { id: 'Indie Folk', title: 'Indie Folk', kicker: 'Acoustic', bg: '#166534' },
    { id: 'Modern Classical', title: 'Classical', kicker: 'Felt Piano', bg: '#44403C' },
    { id: 'Mood: Focus', title: 'Deep Focus', kicker: 'Mood', bg: '#0F766E' },
    { id: 'Mood: Night', title: 'Late Night', kicker: 'Mood', bg: '#312E81' }
  ];

  const FRIENDS = [
    { id: 'fr-1', name: 'Maya Chen', initials: 'MC', color: '#FA243C', trackId: 'trk-04', context: 'Midnight Velvet', time: '2m' },
    { id: 'fr-2', name: 'Liam O’Connor', initials: 'LO', color: '#2563EB', trackId: 'trk-13', context: 'Electric Boulevard', time: '7m' },
    { id: 'fr-3', name: 'Sofia Rossi', initials: 'SR', color: '#16A34A', trackId: 'trk-16', context: 'Deep Focus & Flow', time: '14m' },
    { id: 'fr-4', name: 'Noah Patel', initials: 'NP', color: '#D97706', trackId: 'trk-10', context: 'Daily Mix 2', time: '32m' },
    { id: 'fr-5', name: 'Elena Novak', initials: 'EN', color: '#7C3AED', trackId: 'trk-01', context: 'Discover Weekly', time: '1h' }
  ];

  const DEVICES = [
    { id: 'dev-pc', name: 'This PC — Cadence App', type: 'Desktop Web Player', detail: 'Lossless 24-bit/192 kHz', icon: 'desktop' },
    { id: 'dev-phone', name: 'iPhone 16 Pro', type: 'Mobile App', detail: 'Connected via Wi-Fi', icon: 'phone' },
    { id: 'dev-buds', name: 'AirPods Pro (2nd Gen)', type: 'Headphones', detail: 'Spatial Audio Ready', icon: 'dj' },
    { id: 'dev-home', name: 'Living Room Speaker', type: 'Cadence Connect', detail: 'Stereo Pair • 16-bit FLAC', icon: 'radio' }
  ];

  const EQ_FREQS = [60, 170, 350, 1000, 3500, 10000];
  const EQ_LABELS = ['60 Hz', '170 Hz', '350 Hz', '1 kHz', '3.5 kHz', '10 kHz'];
  const EQ_PRESETS = {
    'Flat': [0, 0, 0, 0, 0, 0],
    'Bass Booster': [6, 4.5, 2, 0, -0.5, 0],
    'Vocal Booster': [-1.5, -1, 1.5, 4.5, 4, 1.5],
    'Electronic': [5, 3.5, -1, 1.5, 4, 5],
    'Rock': [4.5, 2.5, -1.5, 2, 4, 4.5],
    'Acoustic': [2.5, 1.5, 1, 2, 3, 2.5],
    'Late Night': [3, 2, 0, -1, -2, -2.5]
  };

  const DJ_SEGMENTS = [
    {
      id: 'dj-opener',
      label: 'Warm-Up Mix',
      caption: 'Starting things off right — here are the crisp indie-electronic cuts you’ve had on repeat this week, blended smoothly in Lossless Audio.',
      trackIds: ['trk-01', 'trk-02', 'trk-13']
    },
    {
      id: 'dj-focus',
      label: 'Deep Focus Session',
      caption: 'Switching gears into calm felt piano and Shibuya lo-fi Rhodes so you can stay locked in without distractions.',
      trackIds: ['trk-16', 'trk-10', 'trk-11', 'trk-17']
    },
    {
      id: 'dj-night',
      label: 'After-Hours R&B',
      caption: 'Lowering the lights with slow-burn velvet R&B and late-night downtempo classics matched around 85–95 BPM.',
      trackIds: ['trk-04', 'trk-05', 'trk-06', 'trk-12']
    },
    {
      id: 'dj-discovery',
      label: 'Fresh Discoveries',
      caption: 'Digging deeper into your library neighborhood — three acoustic and synth-pop gems you haven’t played yet.',
      trackIds: ['trk-07', 'trk-14', 'trk-08', 'trk-15']
    }
  ];

  const QUALITY_OPTIONS = [
    { id: 'low', label: 'Low', detail: '24 kbps AAC • Data Saver', badge: '24 kbps' },
    { id: 'normal', label: 'Normal', detail: '96 kbps AAC', badge: '96 kbps' },
    { id: 'high', label: 'High', detail: '160 kbps AAC', badge: '160 kbps' },
    { id: 'very-high', label: 'Very High', detail: '320 kbps OGG • Premium', badge: '320 kbps', premium: true },
    { id: 'lossless', label: 'Lossless FLAC', detail: '24-bit / 192 kHz • Studio Master', badge: 'Lossless', premium: true },
    { id: 'atmos', label: 'Spatial Atmos', detail: 'Dolby Atmos Master • Premium', badge: 'Spatial', premium: true }
  ];

  global.CadenceData = {
    ARTISTS,
    ALBUMS,
    TRACKS,
    CURATED_PLAYLISTS,
    PODCASTS,
    CONCERTS,
    GENRES,
    FRIENDS,
    DEVICES,
    EQ_FREQS,
    EQ_LABELS,
    EQ_PRESETS,
    DJ_SEGMENTS,
    QUALITY_OPTIONS
  };
})(window);
