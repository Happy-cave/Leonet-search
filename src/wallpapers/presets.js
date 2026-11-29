// Bundled wallpapers. Every file is CC0 (public domain) — see CREDITS.md.
// Keep this list, CREDITS.md and tools/fetch_wallpapers.py in sync.
// tone: 'light' | 'dark' decides text colour when theme = auto.

const W = 'assets/wallpapers/';
const CC0 = { name: 'CC0 1.0', url: 'https://creativecommons.org/publicdomain/zero/1.0/' };
const commons = (file) => 'https://commons.wikimedia.org/wiki/File:' + file;

export const photos = [
  { id: 'lake-clouds', name: 'Lake & clouds', tone: 'light', author: 'Ales Krivec', source: commons('Clouds_mirrored_in_a_mountain_lake_(Unsplash).jpg') },
  { id: 'kawaguchi-lake', name: 'Lake Kawaguchi', tone: 'light', author: 'DimiTalen', source: commons('Kawaguchiko_rowing_center_jetties_on_Lake_Kawaguchi,_with_Mount_Setto_in_the_background,_Fujikawaguchiko,_2016.jpg') },
  { id: 'alpine-peaks', name: 'Alpine peaks', tone: 'light', author: 'Jörg Braukmann', source: commons('Wetterspitzen_(Stubaier_Alpen).jpg') },
  { id: 'griheza-beach', name: 'Greek cove', tone: 'dark', author: 'Jebulon', source: commons('Beach_Griheza,_Giannitsi,_Euboea,_Greece.jpg') },
  { id: 'gobi-dunes', name: 'Gobi dunes', tone: 'dark', author: 'Bernard Gagnon', source: commons('Khongoryn_Els_03.jpg') },
  { id: 'snow-valley', name: 'Snow valley', tone: 'light', author: 'DimiTalen', source: commons('Vernette_valley_and_Col_du_Glandon,_Saint-Colomban-des-Villards,_2023.jpg') },
  { id: 'snowy-ridge', name: 'Snowy ridge', tone: 'light', author: 'Dhx1', source: commons('Main_Range_Track,_Kosciuszko_National_Park_35.jpg') },
  { id: 'baltic-sunset', name: 'Dusk harbour', tone: 'dark', author: 'W.carter', source: commons('Sunset_over_Trommekilen_from_Norrkila_6.jpg') },
  { id: 'moonlit-lake', name: 'Moonlit lake', tone: 'dark', author: 'Wilfredor', source: commons('Lac_Delage_at_night,_Quebec,_Canada.jpg') },
  { id: 'fjord-stars', name: 'Fjord stars', tone: 'dark', author: 'W.carter', source: commons('Stars_and_Milky_Way_over_Åbyfjorden_1.jpg') },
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
  { id: 'anim-rain', name: 'Soft rain', kind: 'canvas', scene: 'rain', tone: 'dark', base: `${W}snowy-ridge.jpg` },
  { id: 'anim-stars', name: 'Night sky', kind: 'canvas', scene: 'stars', tone: 'dark' },
];

export const allPresets = [...photos, ...videos, ...animated];
export const findPreset = (id) => allPresets.find((p) => p.id === id);
