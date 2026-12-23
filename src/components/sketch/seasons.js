import { createContext, useContext } from 'react';

// What each holiday does to the town. The one showing on the App Store's countdown calendar is the season: the next one coming up,
// until someone turns the page.

// The ground's colors by the height of the sun (day.js): deep night, dusk, sunset, day
const grass = { far: ['#2d5a50', '#4f7360', '#a9c477', '#a5d687'], near: ['#214840', '#3f6250', '#8eb265', '#8cc872'], lawn: '#93cc78' };
const snow = { far: ['#4c5e90', '#8d86b3', '#f3dcd8', '#f4f9fd'], near: ['#3f5083', '#7a78a8', '#dfcad6', '#e2edf6'] };
const chill = { far: ['#37534f', '#5f6e63', '#b4b689', '#b4c492'], near: ['#2a4541', '#4c5f55', '#9ba273', '#9eb27d'], lawn: '#a8bb86' };
const thaw = { far: ['#3a5a52', '#5f7462', '#b5bd83', '#b6cc8e'], near: ['#2c4a43', '#4c6353', '#9caa6d', '#a0bd78'], lawn: '#a9c581' };
const late = { far: ['#36594a', '#5c7358', '#b7c26e', '#b9d47c'], near: ['#29483b', '#4b6249', '#9db05b', '#a3c566'], lawn: '#aaca6c' };
const fall = { far: ['#40574a', '#6a6f55', '#bdb869', '#c3c97a'], near: ['#314639', '#575f46', '#a4a457', '#adb765'], lawn: '#b5be6c' };
const bare = { far: ['#474f49', '#716a57', '#bfab70', '#cabd86'], near: ['#383f3a', '#5d5846', '#a8965c', '#b6a870'], lawn: '#bdaf77' };

// `peaks` is how far down the mountains their snow reaches, from 0 to 1.
// `awning` is the colors of the App Store's stripes, taking turns (coral and cream without it).
// `banners` is what the planes' banners say about it, each with the colors of its cloth and its letters (planes.js).
// Trees: `kind` is how they're drawn (grove.js), and `leaves` the colors they come in, taking turns
const green = { kind: 'full', leaves: ['#62a163'] };
const wintry = { snow: 'deep', peaks: 0.66, ground: snow, trees: { kind: 'snowy' }, bush: { leaf: '#4f8a63', snow: true } };
const summery = { peaks: 0.17, ground: grass, trees: { ...green, blossoms: ['#fff4da', '#ffc4d2'], few: true }, bush: { leaf: '#5a9a5c', flowers: true }, fountain: 'full' };

export const seasons = {
  Christmas: { banners: [['MERRY CHRISTMAS', '#d8433f', '#fff8e6'], ['HAPPY HOLIDAYS', '#3f8f5b', '#fff8e6'], ['HO HO HO', '#fff8e6', '#2f7d4b'], ['LET IT SNOW', '#d9effb', '#2f62a3']], ...wintry, fountain: 'tree', festive: true, flyer: 'sleigh', awning: ['#d8433f', '#fff4da', '#3f8f5b', '#fff4da'] },
  "New Year's Day": { banners: [['HAPPY NEW YEAR', '#3b4a8c', '#ffd25e']], ...wintry, fountain: 'tree', festive: true, fireworks: ['#ffd25e', '#ff8fb0', '#8fd8ff', '#fff4da', '#b79bff'], awning: ['#d8433f', '#fff4da', '#3f8f5b', '#fff4da'] },
  "Valentine's Day": { snow: 'patches', peaks: 0.58, ground: chill, trees: { kind: 'budding', buds: ['#a9cf7c', '#f0a3b8'] }, bush: { leaf: '#5f9767' }, fountain: 'frozen', northernLights: true, awning: ['#d8433f', '#ffffff'] },
  "St. Patrick's Day": { peaks: 0.42, ground: thaw, trees: { kind: 'leafing', leaves: ['#9ccb68', '#8cc065', '#aed578'], buds: ['#f3a9bd', '#a8d86e'] }, bush: { leaf: '#6aa060' }, fountain: 'full', clovers: true, rainbow: true, cargo: 'gold', awning: ['#4f9f5f', '#fff4da'] },
  Easter: { ...summery, peaks: 0.31, trees: { kind: 'full', leaves: ['#f4b6c6', '#8cc774', '#f6dd8f'], blossoms: ['#fffaf0', '#fff0c9'] }, cargo: 'eggs', bunting: [['#a8dfc0', '#fffaf0', '#ffe08a'], ['#a9d6f5', '#fffaf0', '#f8bccd'], ['#ffc49b', '#fffaf0', '#cdbdf0']], awning: ['#a8dfc0', '#fff4da', '#ffdf85', '#fff4da', '#a9d6f5', '#fff4da', '#ffc49b', '#fff4da'] },
  'Memorial Day': summery,
  'the Fourth of July': { ...summery, trees: green, bush: { leaf: '#5a9a5c' }, fireworks: ['#ff5d55', '#ffffff', '#5f9bff'], flag: 'american', bunting: [['#d8433f', '#ffffff', '#35589e']], awning: ['#d8433f', '#ffffff', '#35589e', '#ffffff'] },
  'Labor Day': { peaks: 0.08, ground: late, trees: { kind: 'full', leaves: ['#86ad55', '#7ca858', '#94b255'] }, bush: { leaf: '#71a052' }, fountain: 'full', awning: ['#3f9aa8', '#fff4da'] },
  Halloween: { banners: [['TRICK OR TREAT', '#f08a35', '#33264f'], ['BOO!', '#5d4a91', '#ffffff']], flyer: 'witch', peaks: 0.13, ground: fall, trees: { kind: 'full', leaves: ['#e58a35', '#cf5a3a', '#eab043'] }, bush: { leaf: '#8f9a45' }, fountain: 'cobwebs', pumpkins: 'carved', fallen: ['#b99a4c', '#b98a4a', '#a3984a'], haunted: true, awning: ['#f08a35', '#5d4a91'] },
  Thanksgiving: { banners: [['GIVE THANKS', '#b5562f', '#ffe9b8']], peaks: 0.27, ground: bare, trees: { kind: 'sparse', leaves: ['#b5713a', '#96583a', '#bf8d47'] }, bush: { leaf: '#947f48' }, fountain: 'off', pumpkins: 'plain', fallen: ['#ab8a50', '#a87c49', '#b8944f'], awning: ['#b5562f', '#fff4da', '#dba03c', '#fff4da'] },
};

// the ground's colors until the time of day is known (day.js), and the color of shadows on it: blue on snow
export const groundStyle = (holiday) => ({ '--ground-far': seasons[holiday].ground.far[3], '--ground-near': seasons[holiday].ground.near[3], '--shadow': seasons[holiday].snow === 'deep' ? '#5b7096' : '#2f5a35' });

const Season = createContext(seasons['Memorial Day']);
export const SeasonProvider = ({ holiday, children }) => <Season.Provider value={seasons[holiday]}>{children}</Season.Provider>;
export const useSeason = () => useContext(Season);
