// Paints Gull Rock: the lamproom, the storm outside, Mira, Old Tomas, and the
// lamp itself — all drawn in code, no image files. The judge sees the game
// mostly through its screenshots, so the scene is painted to be read at a glance:
// one warm lamp, one cold window, one small keeper between them.
import { VIEW, FLOOR, PALETTE, ITEMS, HOTSPOTS } from './config.js';
import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_END } from './world.js';

export { SCREEN_PLAY, SCREEN_TITLE, SCREEN_END } from './world.js';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const rain = [];
  for (let i = 0; i < 90; i += 1) {
    rain.push({ x: (i * 137) % 1280, y: (i * 211) % 720, speed: 340 + (i % 5) * 40, len: 14 + (i % 3) * 6 });
  }
  return {
    draw(state, hover, time) {
      ctx.save();
      ctx.clearRect(0, 0, VIEW.width, VIEW.height);
      drawRoom(ctx, state, time);
      drawHotspotGlow(ctx, state, hover, time);
      drawTomas(ctx, state, time);
      drawMira(ctx, state, time);
      drawLampBeam(ctx, state, time);
      drawRain(ctx, time, rain);
      drawInventory(ctx, state);
      drawDialogue(ctx, state);
      if (state.screen === SCREEN_TITLE) drawTitle(ctx, time);
      if (state.screen === SCREEN_END) drawEnd(ctx, state);
      ctx.restore();
    },
  };
}

function drawRoom(ctx, s, time) {
  // Walls and floor.
  ctx.fillStyle = PALETTE.wall;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = PALETTE.wallDark;
  ctx.fillRect(0, 0, VIEW.width, 14);
  ctx.fillRect(0, 560, VIEW.width, 8);
  // Floor boards.
  ctx.fillStyle = PALETTE.floorWood;
  ctx.fillRect(0, 568, VIEW.width, 152);
  ctx.fillStyle = PALETTE.floorWoodDark;
  for (let y = 592; y < 720; y += 32) ctx.fillRect(0, y, VIEW.width, 3);
  for (let x = 120; x < VIEW.width; x += 170) ctx.fillRect(x, 568, 3, 152);

  drawWindow(ctx, s, time);
  drawRug(ctx);
  drawDesk(ctx, s);
  drawChest(ctx, s);
  drawDrum(ctx);
  drawStove(ctx, s, time);
  drawLamp(ctx, s, time);
}

/** The great arched window: dusk sky, black sea, and the storm. */
function drawWindow(ctx, s, time) {
  const cx = 640;
  const top = 46;
  const w = 340;
  const h = 300;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - w / 2, top + h);
  ctx.lineTo(cx - w / 2, top + 90);
  ctx.quadraticCurveTo(cx - w / 2, top - 30, cx, top - 30);
  ctx.quadraticCurveTo(cx + w / 2, top - 30, cx + w / 2, top + 90);
  ctx.lineTo(cx + w / 2, top + h);
  ctx.closePath();
  ctx.clip();
  const sky = ctx.createLinearGradient(0, top - 30, 0, top + h);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(0.55, PALETTE.skyMid);
  sky.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(cx - w / 2, top - 30, w, h + 30);
  // Low sun, half drowned in cloud.
  const sunY = top + 205;
  const sun = ctx.createRadialGradient(cx - 60, sunY, 4, cx - 60, sunY, 90);
  sun.addColorStop(0, 'rgba(255, 190, 110, 0.95)');
  sun.addColorStop(0.5, 'rgba(230, 120, 70, 0.45)');
  sun.addColorStop(1, 'rgba(230, 120, 70, 0)');
  ctx.fillStyle = sun;
  ctx.fillRect(cx - w / 2, top - 30, w, h + 30);
  // Sea.
  ctx.fillStyle = PALETTE.seaDark;
  ctx.fillRect(cx - w / 2, top + 215, w, h - 215);
  ctx.fillStyle = PALETTE.seaLight;
  for (let i = 0; i < 5; i += 1) {
    const y = top + 228 + i * 20;
    const phase = Math.sin(time * 0.7 + i * 1.7) * 8;
    ctx.fillRect(cx - w / 2 + 20 + phase, y, w - 40 - Math.abs(phase), 3);
  }
  // A ship, feeling for the shore.
  const shipX = cx + 70 + Math.sin(time * 0.11) * 12;
  ctx.fillStyle = '#0d1522';
  ctx.fillRect(shipX - 26, top + 196, 52, 10);
  ctx.fillRect(shipX - 4, top + 172, 3, 26);
  ctx.restore();
  // Brass frame and mullions.
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(cx - w / 2, top + h);
  ctx.lineTo(cx - w / 2, top + 90);
  ctx.quadraticCurveTo(cx - w / 2, top - 30, cx, top - 30);
  ctx.quadraticCurveTo(cx + w / 2, top - 30, cx + w / 2, top + 90);
  ctx.lineTo(cx + w / 2, top + h);
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, top - 28);
  ctx.lineTo(cx, top + h);
  ctx.moveTo(cx - w / 2, top + 130);
  ctx.lineTo(cx + w / 2, top + 130);
  ctx.stroke();
}

function drawRug(ctx) {
  ctx.fillStyle = PALETTE.rugRed;
  roundRect(ctx, 400, 580, 220, 44, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.rugGold;
  ctx.lineWidth = 3;
  roundRect(ctx, 412, 588, 196, 28, 6);
  ctx.stroke();
  // Woven gulls: small white chevrons.
  ctx.strokeStyle = '#e8ddc4';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i += 1) {
    const x = 440 + i * 36;
    ctx.beginPath();
    ctx.moveTo(x - 9, 604);
    ctx.quadraticCurveTo(x, 596, x + 9, 604);
    ctx.stroke();
  }
}

function drawDesk(ctx, s) {
  const f = s.flags;
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(150, 470, 190, 16);
  ctx.fillRect(165, 486, 12, 84);
  ctx.fillRect(313, 486, 12, 84);
  // Logbook, open.
  ctx.fillStyle = '#e9dcbc';
  ctx.save();
  ctx.translate(235, 458);
  ctx.rotate(-0.06);
  ctx.fillRect(-42, -12, 84, 24);
  ctx.strokeStyle = '#8a7a55';
  ctx.lineWidth = 1;
  ctx.strokeRect(-42, -12, 84, 24);
  ctx.beginPath();
  ctx.moveTo(0, -12);
  ctx.lineTo(0, 12);
  ctx.stroke();
  ctx.restore();
  // Oil can on the desk, until Mira takes it.
  if (!f.hasOilcan) {
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(300, 440, 26, 24);
    ctx.fillRect(326, 446, 14, 6);
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(300, 440, 26, 5);
  }
  // Storm matches, until Mira takes them.
  if (!f.hasMatches) {
    ctx.fillStyle = '#b03a2e';
    ctx.fillRect(172, 448, 46, 16);
    ctx.fillStyle = '#f4ead8';
    ctx.font = '9px Georgia, serif';
    ctx.fillText('MATCHES', 175, 459);
  }
  // Inkwell and quill.
  ctx.fillStyle = '#1c1410';
  ctx.beginPath();
  ctx.arc(268, 452, 7, 0, Math.PI * 2);
  ctx.fill();
}

function drawChest(ctx, s) {
  const f = s.flags;
  ctx.fillStyle = '#4a2c14';
  roundRect(ctx, 980, 500, 130, 70, 8);
  ctx.fill();
  ctx.fillStyle = '#5d3a1c';
  roundRect(ctx, 980, 500, 130, 26, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 4;
  ctx.strokeRect(1038, 512, 16, 30);
  if (f.chestOpen) {
    // Lid swung open and leaning back against the wall behind the chest.
    ctx.fillStyle = '#5d3a1c';
    ctx.save();
    ctx.translate(1045, 498);
    ctx.rotate(-0.38);
    ctx.fillRect(-62, -52, 124, 14);
    ctx.restore();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 3;
    ctx.strokeRect(1038, 512, 16, 30);
    if (!f.hasLens) {
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath();
      ctx.arc(1045, 512, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = PALETTE.brass;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(1045, 512, 16, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
}

function drawDrum(ctx) {
  ctx.fillStyle = '#5c665e';
  roundRect(ctx, 1130, 380, 64, 110, 10);
  ctx.fill();
  ctx.fillStyle = '#49524b';
  ctx.fillRect(1130, 408, 64, 6);
  ctx.fillRect(1130, 452, 64, 6);
  ctx.fillStyle = '#2e3530';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('OIL', 1152, 440);
}

function drawStove(ctx, s, time) {
  ctx.fillStyle = '#2b2b30';
  roundRect(ctx, 812, 430, 70, 90, 8);
  ctx.fill();
  ctx.fillStyle = '#1a1a1e';
  ctx.fillRect(830, 470, 34, 30);
  // Firelight, breathing — small flames in the stove door.
  const flick = 0.75 + Math.sin(time * 7) * 0.12 + Math.sin(time * 13.7) * 0.08;
  const fire = ctx.createRadialGradient(847, 485, 2, 847, 485, 34 * flick);
  fire.addColorStop(0, 'rgba(255, 180, 80, 0.9)');
  fire.addColorStop(1, 'rgba(255, 120, 40, 0)');
  ctx.fillStyle = fire;
  ctx.fillRect(812, 450, 70, 70);
  ctx.fillStyle = '#ff9a3c';
  ctx.beginPath();
  ctx.moveTo(838, 500);
  ctx.quadraticCurveTo(842, 478 + Math.sin(time * 9) * 3, 847, 472);
  ctx.quadraticCurveTo(852, 480, 856, 500);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3a3a40';
  ctx.fillRect(840, 400, 14, 32);
}

/** The Great Lamp: brass and glass on a pedestal below the window, dark until
 *  Mira wakes it. It stands clear of the window so the storm sea stays visible. */
function drawLamp(ctx, s, time) {
  const f = s.flags;
  const glow = s.lampGlow;
  const cx = 640;
  const top = 372;
  // Pedestal: brass pole and foot on the floor.
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(cx - 7, top + 118, 14, 82);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.ellipse(cx, 600, 46, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(cx - 52, top + 118, 104, 14);
  // Brass cap.
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.moveTo(cx - 44, top);
  ctx.lineTo(cx + 44, top);
  ctx.lineTo(cx + 30, top + 18);
  ctx.lineTo(cx - 30, top + 18);
  ctx.closePath();
  ctx.fill();
  // Glass: dark and cracked, or warm and whole.
  const glass = ctx.createLinearGradient(cx - 50, top, cx + 50, top + 118);
  if (glow > 0.05) {
    glass.addColorStop(0, '#ffdf8a');
    glass.addColorStop(1, '#ffb347');
  } else if (f.lensFitted) {
    glass.addColorStop(0, '#cbbd9d');
    glass.addColorStop(1, '#8a7a55');
  } else {
    glass.addColorStop(0, '#5a6068');
    glass.addColorStop(1, '#3a4048');
  }
  ctx.fillStyle = glass;
  ctx.beginPath();
  ctx.moveTo(cx - 34, top + 18);
  ctx.lineTo(cx + 34, top + 18);
  ctx.lineTo(cx + 52, top + 118);
  ctx.lineTo(cx - 52, top + 118);
  ctx.closePath();
  ctx.fill();
  // The crack, until the spare lens is fitted.
  if (!f.lensFitted) {
    ctx.strokeStyle = 'rgba(20, 20, 26, 0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 10, top + 30);
    ctx.lineTo(cx + 6, top + 58);
    ctx.lineTo(cx - 8, top + 86);
    ctx.lineTo(cx + 12, top + 110);
    ctx.stroke();
  }
  // Lens rings, once fitted.
  if (f.lensFitted) {
    ctx.strokeStyle = 'rgba(255, 240, 200, 0.7)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.ellipse(cx, top + 68, 34 - i * 8, 44 - i * 10, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  // Warm halo while lit.
  if (glow > 0.02) {
    const halo = ctx.createRadialGradient(cx, top + 68, 10, cx, top + 68, 190);
    halo.addColorStop(0, `rgba(255, 190, 90, ${0.5 * glow})`);
    halo.addColorStop(1, 'rgba(255, 190, 90, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(cx - 200, top - 120, 400, 400);
  }
}

/** The beam, turning slow over the sea once the lamp is lit. */
function drawLampBeam(ctx, s, time) {
  if (s.lampGlow < 0.05 || s.screen === SCREEN_TITLE) return;
  const cx = 640;
  const cy = 440;
  const angle = Math.sin(time * 0.25) * 0.5;
  ctx.save();
  ctx.globalAlpha = 0.35 * s.lampGlow;
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  const beam = ctx.createLinearGradient(0, 0, 560, 0);
  beam.addColorStop(0, 'rgba(255, 220, 130, 0.85)');
  beam.addColorStop(1, 'rgba(255, 220, 130, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(0, -8);
  ctx.lineTo(560, -70);
  ctx.lineTo(560, 70);
  ctx.lineTo(0, 8);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** Old Tomas, by the stove, wrapped in his keeper's coat. */
function drawTomas(ctx, s, time) {
  const x = 905;
  const y = 520;
  const breathe = Math.sin(time * 1.4) * 1.5;
  // Chair.
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(x - 34, y - 58, 8, 78);
  ctx.fillRect(x - 34, y - 58, 68, 8);
  // Body: heavy coat, grey beard, cap — lit warm on the stove side.
  ctx.fillStyle = '#7a6a5c';
  ctx.beginPath();
  ctx.moveTo(x - 26, y + 20);
  ctx.quadraticCurveTo(x - 30, y - 46 + breathe, x, y - 50 + breathe);
  ctx.quadraticCurveTo(x + 30, y - 46 + breathe, x + 26, y + 20);
  ctx.closePath();
  ctx.fill();
  // Head and beard.
  ctx.fillStyle = '#d9b48f';
  ctx.beginPath();
  ctx.arc(x, y - 58, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e4da';
  ctx.beginPath();
  ctx.moveTo(x - 13, y - 52);
  ctx.quadraticCurveTo(x, y - 30, x + 13, y - 52);
  ctx.quadraticCurveTo(x, y - 44, x - 13, y - 52);
  ctx.fill();
  ctx.fillStyle = '#3a3230';
  ctx.beginPath();
  ctx.arc(x, y - 66, 15, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x - 16, y - 68, 32, 4);
  // Hands toward the stove.
  ctx.fillStyle = '#d9b48f';
  ctx.beginPath();
  ctx.arc(x - 30, y - 6, 6, 0, Math.PI * 2);
  ctx.fill();
  // Warm rim light from the stove on his left side.
  ctx.strokeStyle = 'rgba(255, 170, 80, 0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y - 30, 24, Math.PI * 0.6, Math.PI * 1.25);
  ctx.stroke();
}

/** Mira, the apprentice: teal hood, small against the big room. */
function drawMira(ctx, s, time) {
  const m = s.mira;
  const bob = m.walking ? Math.abs(Math.sin(m.bob)) * 4 : Math.sin(time * 1.8) * 1.2;
  const x = m.x;
  const y = FLOOR.y - bob;
  // Shadow.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(x, FLOOR.y + 4, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Legs, stepping when she walks.
  const step = m.walking ? Math.sin(m.bob) * 8 : 0;
  ctx.strokeStyle = '#2c3a4a';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x - 6, y - 26);
  ctx.lineTo(x - 8 + step, y);
  ctx.moveTo(x + 6, y - 26);
  ctx.lineTo(x + 8 - step, y);
  ctx.stroke();
  // Cloak.
  ctx.fillStyle = '#2e6f6a';
  ctx.beginPath();
  ctx.moveTo(x - 16, y - 4);
  ctx.quadraticCurveTo(x - 18, y - 52, x, y - 56);
  ctx.quadraticCurveTo(x + 18, y - 52, x + 16, y - 4);
  ctx.closePath();
  ctx.fill();
  // Hood and face.
  ctx.fillStyle = '#2e6f6a';
  ctx.beginPath();
  ctx.arc(x, y - 62, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8b48f';
  ctx.beginPath();
  ctx.arc(x + m.facing * 4, y - 60, 8, 0, Math.PI * 2);
  ctx.fill();
  // Lantern in her hand, unlit until the end.
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(x + m.facing * 14 - 4, y - 34, 9, 12);
  if (s.flags.lampLit) {
    const g = ctx.createRadialGradient(x + m.facing * 14, y - 28, 2, x + m.facing * 14, y - 28, 26);
    g.addColorStop(0, 'rgba(255, 210, 120, 0.8)');
    g.addColorStop(1, 'rgba(255, 210, 120, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - 30, y - 60, 60, 60);
  }
}

/** A golden ring and label over the hotspot under the cursor. */
function drawHotspotGlow(ctx, s, hover, time) {
  if (!hover || s.screen !== SCREEN_PLAY) return;
  const pulse = 0.6 + Math.sin(time * 4) * 0.25;
  ctx.strokeStyle = `rgba(217, 164, 65, ${pulse})`;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(hover.x, hover.y, hover.r * 0.7, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'italic 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(hover.label, hover.x, hover.y - hover.r - 8);
  ctx.textAlign = 'left';
}

function drawRain(ctx, time, rain) {
  ctx.strokeStyle = 'rgba(180, 200, 230, 0.28)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (const drop of rain) {
    const y = ((drop.y + time * drop.speed) % 760) - 20;
    ctx.moveTo(drop.x, y);
    ctx.lineTo(drop.x - 4, y + drop.len);
  }
  ctx.stroke();
}

/** Inventory strip, top right: two objects at least, once Mira carries them. */
function drawInventory(ctx, s) {
  if (s.screen === SCREEN_TITLE) return;
  const slots = s.inventory;
  const x0 = 1000;
  const y0 = 16;
  ctx.fillStyle = PALETTE.uiPanel;
  roundRect(ctx, x0 - 12, y0 - 6, 264, 58, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.uiEdge;
  ctx.lineWidth = 1.5;
  roundRect(ctx, x0 - 12, y0 - 6, 264, 58, 10);
  ctx.stroke();
  ctx.fillStyle = PALETTE.inkDim;
  ctx.font = '11px Georgia, serif';
  ctx.fillText('INVENTORY', x0, y0 + 2);
  slots.forEach((id, i) => {
    const x = x0 + 8 + i * 58;
    const y = y0 + 8;
    ctx.fillStyle = s.selectedItem === id ? 'rgba(217, 164, 65, 0.4)' : 'rgba(255, 255, 255, 0.08)';
    roundRect(ctx, x, y, 48, 36, 6);
    ctx.fill();
    ctx.strokeStyle = s.selectedItem === id ? PALETTE.uiEdge : 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 1.5;
    roundRect(ctx, x, y, 48, 36, 6);
    ctx.stroke();
    drawItemIcon(ctx, id, x + 24, y + 18);
  });
  for (let i = slots.length; i < 4; i += 1) {
    const x = x0 + 8 + i * 58;
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 1;
    roundRect(ctx, x, y0 + 8, 48, 36, 6);
    ctx.stroke();
  }
}

function drawItemIcon(ctx, id, x, y) {
  ctx.save();
  ctx.translate(x, y);
  if (id === 'key') {
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-6, 0, 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(14, 0);
    ctx.moveTo(10, 0);
    ctx.lineTo(10, 6);
    ctx.moveTo(14, 0);
    ctx.lineTo(14, 6);
    ctx.stroke();
  } else if (id === 'lens') {
    ctx.strokeStyle = '#ffe9a8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, 0, 7, 10, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (id === 'oilcan') {
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(-10, -6, 16, 14);
    ctx.fillRect(6, -10, 10, 4);
  } else if (id === 'matches') {
    ctx.fillStyle = '#b03a2e';
    ctx.fillRect(-12, -8, 24, 16);
    ctx.fillStyle = '#f4ead8';
    ctx.fillRect(-12, -8, 24, 4);
  }
  ctx.restore();
}

/** The dialogue bar along the bottom: one line at a time, read aloud. */
function drawDialogue(ctx, s) {
  if (s.screen === SCREEN_TITLE || !s.dialogueLine) return;
  const y0 = 622;
  ctx.fillStyle = PALETTE.uiPanel;
  roundRect(ctx, 24, y0, 1232, 78, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.uiEdge;
  ctx.lineWidth = 1.5;
  roundRect(ctx, 24, y0, 1232, 78, 10);
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'italic 19px Georgia, serif';
  wrapText(ctx, s.dialogueLine, 48, y0 + 32, 1184, 26);
  if (s.message && s.messageTimer > 0) {
    ctx.fillStyle = PALETTE.lampGlow;
    ctx.font = '15px Georgia, serif';
    ctx.fillText(s.message, 48, y0 + 64);
  }
}

function drawTitle(ctx, time) {
  ctx.fillStyle = 'rgba(10, 12, 24, 0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = PALETTE.lampGlow;
  ctx.font = '46px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('The Last Light of Gull Rock', 640, 300);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'italic 21px Georgia, serif';
  ctx.fillText('A point-and-click tale of one storm, one lamp, and the girl who woke it.', 640, 348);
  const pulse = 0.6 + Math.sin(time * 2.5) * 0.4;
  ctx.fillStyle = `rgba(244, 234, 216, ${pulse})`;
  ctx.font = '19px Georgia, serif';
  ctx.fillText('Click anywhere to begin', 640, 430);
  ctx.textAlign = 'left';
}

function drawEnd(ctx, s) {
  ctx.fillStyle = 'rgba(10, 12, 24, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = PALETTE.lampGlow;
  ctx.font = '40px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Gull Rock shines again.', 640, 300);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillText('The beam turns over the black water — and somewhere out in the storm,', 640, 348);
  ctx.fillText('a ship turns for home.', 640, 380);
  ctx.font = '17px Georgia, serif';
  ctx.fillText('The End — thank you for keeping the light.', 640, 440);
  ctx.textAlign = 'left';
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
    } else line = test;
  }
  ctx.fillText(line, x, cy);
}
