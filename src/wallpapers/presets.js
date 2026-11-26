// Bundled wallpapers. Every file is CC0 (public domain) — see CREDITS.md.
// tone: 'light' | 'dark' decides text colour when theme = auto.

const W = 'assets/wallpapers/';
const CC0 = { name: 'CC0 1.0', url: 'https://creativecommons.org/publicdomain/zero/1.0/' };
const commons = (file) => 'https://commons.wikimedia.org/wiki/File:' + file;

export const photos = [
  { id: 'lake-clouds', name: 'Lake & clouds', tone: 'light', author: 'Ales Krivec', source: commons('Clouds_mirrored_in_a_mountain_lake_(Unsplash).jpg') },
  { id: 'snow-reflection', name: 'Snow peaks', tone: 'light', author: 'Jake Hills', source: commons('Snow_covered_mountains_with_reflection_(Unsplash).jpg') },
  { id: 'fog-forest', name: 'Fog forest', tone: 'light', author: 'Milo McDowell', source: commons('Evergreen_forest_wreathed_in_fog_(Unsplash).jpg') },
  { id: 'ocean-waves', name: 'Shoreline', tone: 'light', author: 'Esther Cuan', source: commons('Ocean_and_waves_(Unsplash).jpg') },
  { id: 'desert-dunes', name: 'Dunes', tone: 'dark', author: 'Joe Mania', source: commons('Desert_Dunes_(Unsplash).jpg') },
  { id: 'baltic-sunset', name: 'Dusk harbour', tone: 'dark', author: 'W.carter', source: commons('Sunset_over_Trommekilen_from_Norrkila_6.jpg') },
  { id: 'garda-night', name: 'Lake at night', tone: 'dark', author: 'Henry Gressmann', source: commons('Lake_Garda_at_Night_(Unsplash).jpg') },
  { id: 'mountain-stars', name: 'Mountain stars', tone: 'dark', author: 'Mehmet Kürşat Değer', source: commons('A_mountain_under_the_stars_(Unsplash).jpg') },
  { id: 'smoky-stars', name: 'Milky Way', tone: 'dark', author: 'JD Mason', source: commons('Stars_Great_Smoky_Mountains_(Unsplash).jpg') },
].map((p) => ({ ...p, kind: 'image', src: `${W}${p.id}.jpg`, thumb: `${W}thumbs/${p.id}.webp`, license: CC0 }));

export const videos = [
  {
    id: 'video-ocean', name: 'Sunset sea (video)', kind: 'video', tone: 'light',
    src: 'assets/videos/ocean-waves.mp4', webm: 'assets/videos/ocean-waves.webm',
    poster: 'assets/videos/ocean-waves-poster.jpg', thumb: 'assets/videos/ocean-waves-thumb.webp',
    author: 'Mostafameraji', source: commons('Ocean_surface_waves_06.ogv'), license: CC0,
  },
];

// Procedural wallpapers drawn on a canvas (code in ./animated/). Original work, MIT.
export const animated = [
  { id: 'anim-clouds', name: 'Drifting clouds', kind: 'canvas', scene: 'clouds', tone: 'light' },
  { id: 'anim-rain', name: 'Soft rain', kind: 'canvas', scene: 'rain', tone: 'dark', base: `${W}fog-forest.jpg` },
  { id: 'anim-stars', name: 'Night sky', kind: 'canvas', scene: 'stars', tone: 'dark' },
];

export const allPresets = [...photos, ...videos, ...animated];
export const findPreset = (id) => allPresets.find((p) => p.id === id);
