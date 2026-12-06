// Mouse and keyboard: hover tells you what answers back, a click sends Mira
// walking there and the thing happens when she arrives. The cursor is the
// game's voice — it always says what a click will do before you make it.
import { HOTSPOTS, VIEW } from './config.js';
import { clickHotspot, clickInventory, startGame, verbFor } from './world.js';
import { SCREEN_TITLE, SCREEN_PLAY } from './world.js';

export function createInput(canvas, world, onBlip) {
  let hover = null;
  let mouse = { x: 0, y: 0 };

  function toGame(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEW.width,
      y: ((event.clientY - rect.top) / rect.height) * VIEW.height,
    };
  }

  function hotspotAt(p) {
    let best = null;
    let bestD = Infinity;
    for (const h of HOTSPOTS) {
      const d = Math.hypot(p.x - h.x, p.y - h.y);
      if (d <= h.r && d < bestD) {
        best = h;
        bestD = d;
      }
    }
    return best;
  }

  function inventoryAt(p) {
    const s = world.state;
    if (s.screen !== SCREEN_PLAY) return null;
    const x0 = 1000;
    const y0 = 16;
    for (let i = 0; i < s.inventory.length; i += 1) {
      const x = x0 + 8 + i * 58;
      if (p.x >= x && p.x <= x + 48 && p.y >= y0 + 8 && p.y <= y0 + 44) return s.inventory[i];
    }
    return null;
  }

  canvas.addEventListener('mousemove', (event) => {
    mouse = toGame(event);
    const s = world.state;
    if (s.screen !== SCREEN_PLAY) {
      hover = null;
      canvas.style.cursor = 'default';
      return;
    }
    const item = inventoryAt(mouse);
    if (item) {
      hover = null;
      canvas.style.cursor = 'pointer';
      canvas.title = s.selectedItem === item ? 'Put it away' : `Hold out the ${item}`;
      return;
    }
    const h = hotspotAt(mouse);
    if (h) {
      hover = { ...h, label: verbFor(world, h) };
      canvas.style.cursor = 'pointer';
    } else {
      hover = null;
      canvas.style.cursor = 'default';
    }
  });

  canvas.addEventListener('click', (event) => {
    const p = toGame(event);
    const s = world.state;
    if (s.screen === SCREEN_TITLE) {
      startGame(world);
      onBlip('start');
      return;
    }
    if (s.screen !== SCREEN_PLAY) return;
    const item = inventoryAt(p);
    if (item) {
      clickInventory(world, item);
      onBlip('pick');
      return;
    }
    const h = hotspotAt(p);
    if (h) {
      clickHotspot(world, h);
      onBlip('click');
    }
  });

  canvas.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && world.state.selectedItem) {
      world.state.selectedItem = null;
    }
  });

  return {
    get hover() {
      return hover;
    },
  };
}
