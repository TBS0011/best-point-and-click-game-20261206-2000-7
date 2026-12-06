// The Last Light of Gull Rock — scene layout, palette and puzzle data.
// One room, one stormy dusk: the lamp room of a lighthouse on Gull Rock.
// Everything is drawn in code; no image, sound or font file is loaded.
export const VIEW = { width: 1280, height: 720 };

// The floor Mira walks on (y where her feet stand, and the walkable x range).
export const FLOOR = { y: 600, left: 90, right: 1190 };

// Dusk palette: cold sea blue against warm lamp amber.
export const PALETTE = {
  skyTop: '#1c2b4a',
  skyMid: '#3a4a6e',
  skyLow: '#c96f3f',
  seaDark: '#16283e',
  seaLight: '#2c4a68',
  wall: '#4a3428',
  wallDark: '#33241c',
  floorWood: '#5d4128',
  floorWoodDark: '#4a3018',
  brass: '#d9a441',
  brassDark: '#9c6f22',
  lampGlass: '#ffe9a8',
  lampGlow: '#ffb347',
  ink: '#f4ead8',
  inkDim: '#cbbd9d',
  rugRed: '#8e2f32',
  rugGold: '#d9a441',
  uiPanel: 'rgba(20, 16, 28, 0.88)',
  uiEdge: '#d9a441',
};

// Inventory items, in the order they can be found.
export const ITEMS = {
  key: { id: 'key', name: 'Brass Key', blurb: 'Heavy, salt-worn, warm from the rug.' },
  lens: { id: 'lens', name: 'Spare Lens', blurb: 'A perfect Fresnel lens, wrapped in oilcloth.' },
  oilcan: { id: 'oilcan', name: 'Oil Can', blurb: 'Half full of lamp oil. It sloshes.' },
  matches: { id: 'matches', name: 'Matches', blurb: 'Storm matches. They light even in the wind.' },
};

// Hotspots: what the player can click. x/y/r describe the click target;
// floorX is where Mira walks to before acting.
export const HOTSPOTS = [
  { id: 'lamp', label: 'the Great Lamp', x: 640, y: 440, r: 100, floorX: 640 },
  { id: 'chest', label: 'the Sea-chest', x: 1045, y: 505, r: 78, floorX: 1010 },
  { id: 'drum', label: 'the Oil Drum', x: 1160, y: 420, r: 60, floorX: 1120 },
  { id: 'rug', label: 'the Woven Rug', x: 480, y: 600, r: 70, floorX: 480 },
  { id: 'tomas', label: 'Old Tomas', x: 905, y: 470, r: 70, floorX: 855 },
  { id: 'window', label: 'the Storm Window', x: 640, y: 130, r: 90, floorX: 640 },
  { id: 'desk', label: 'the Desk', x: 235, y: 500, r: 70, floorX: 250 },
];

// Where things sit in the room (drawn by render.js).
export const PROPS = {
  lamp: { x: 640, y: 96 },
  desk: { x: 150, y: 470 },
  chest: { x: 980, y: 500 },
  drum: { x: 1130, y: 380 },
  stove: { x: 850, y: 430 },
  rug: { x: 400, y: 590 },
  window: { x: 640, y: 60 },
};

// Fixed-step clock for the game loop.
export const STEP = 1 / 60;
export const WALK_SPEED = 170; // pixels per second
