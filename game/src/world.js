// The state of Gull Rock: where Mira stands, what she carries, what the room
// remembers. Every puzzle step is a flag, and every flag changes what the room
// says back — the story is solved from the story, not by trying everything.
import { FLOOR, WALK_SPEED, STEP } from './config.js';
import { LINES, tomasLine } from './dialogue.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_END = 'end';

// The order the lamp must be woken in: lens, then oil, then flame.
export function createWorld(random) {
  const state = {
    screen: SCREEN_TITLE,
    time: 0,
    // Mira, the keeper's apprentice.
    mira: { x: 320, y: FLOOR.y, targetX: null, facing: 1, walking: false, bob: 0 },
    // What the room remembers.
    flags: {
      metTomas: false,
      readLogbook: false,
      hasKey: false,
      chestOpen: false,
      hasLens: false,
      lensFitted: false,
      hasOilcan: false,
      canFull: false,
      oiled: false,
      hasMatches: false,
      lampLit: false,
    },
    inventory: [], // item ids, in the order Mira took them
    dialogue: [...LINES.intro], // lines waiting to be shown, oldest first
    dialogueLine: '', // the line on screen right now
    dialogueTimer: 0,
    selectedItem: null, // inventory item Mira is holding out to use
    message: '', // one-line feedback under the cursor ("Locked." etc.)
    messageTimer: 0,
    lampGlow: 0, // 0 dark .. 1 lit, eased toward its target
    rainSeed: random,
  };
  say(state, null);
  return { state, random };
}

function say(state, line) {
  if (line) state.dialogue.push(line);
  if (state.dialogue.length > 0 && state.dialogueTimer <= 0) {
    state.dialogueLine = state.dialogue.shift();
    state.dialogueTimer = 4.5;
  }
}

/** Advance the world one fixed step. Returns nothing; render reads the state. */
export function stepWorld(world, dt) {
  const s = world.state;
  s.time += dt;
  if (s.dialogueTimer > 0) {
    s.dialogueTimer -= dt;
    if (s.dialogueTimer <= 0) say(s, null);
  }
  if (s.messageTimer > 0) s.messageTimer -= dt;
  const glowTarget = s.flags.lampLit ? 1 : 0;
  s.lampGlow += (glowTarget - s.lampGlow) * Math.min(1, dt * 1.5);
  // Mira walks toward her target, one step at a time.
  const m = s.mira;
  if (m.targetX !== null) {
    const dx = m.targetX - m.x;
    const stride = WALK_SPEED * dt;
    if (Math.abs(dx) <= stride) {
      m.x = m.targetX;
      m.targetX = null;
      m.walking = false;
      if (m.pending) {
        const act = m.pending;
        m.pending = null;
        act();
      }
    } else {
      m.x += Math.sign(dx) * stride;
      m.facing = Math.sign(dx);
      m.walking = true;
      m.bob += dt * 14;
    }
  }
}

/** Mira walks to `floorX`, then `act` runs when she arrives. */
function walkTo(world, floorX, act) {
  const m = world.state.mira;
  m.targetX = Math.max(FLOOR.left, Math.min(FLOOR.right, floorX));
  m.pending = act;
  if (Math.abs(m.targetX - m.x) < 4) {
    m.targetX = null;
    m.pending = null;
    act();
  }
}

/** The verb the cursor offers for a hotspot, given what Mira carries. */
export function verbFor(world, hotspot) {
  const f = world.state.flags;
  const held = world.state.selectedItem;
  if (held) return `Use ${held} on ${hotspot.label}`;
  switch (hotspot.id) {
    case 'tomas': return 'Talk to Old Tomas';
    case 'lamp': return f.lampLit ? 'Look at the Great Lamp' : 'Look at the Great Lamp';
    case 'rug': return f.hasKey ? 'Look at the Woven Rug' : 'Look under the Rug';
    case 'chest': return f.chestOpen ? 'Look in the Sea-chest' : 'Open the Sea-chest';
    case 'desk': return 'Look at the Desk';
    default: return `Look at ${hotspot.label}`;
  }
}

/** Click a hotspot: walk there, then do the thing. */
export function clickHotspot(world, hotspot) {
  const s = world.state;
  if (s.screen !== SCREEN_PLAY) return;
  const held = s.selectedItem;
  walkTo(world, hotspot.floorX, () => actOn(world, hotspot, held));
}

function actOn(world, hotspot, held) {
  const s = world.state;
  const f = s.flags;
  if (held) {
    s.selectedItem = null;
    useItemOn(world, held, hotspot.id);
    return;
  }
  switch (hotspot.id) {
    case 'tomas': {
      // Take the line before marking the meeting: Tomas remembers, so the
      // first visit tells the whole story and later ones move on.
      const line = tomasLine(f);
      f.metTomas = true;
      say(s, line);
      break;
    }
    case 'lamp': {
      if (f.lampLit) say(s, LINES.lookLampLit);
      else if (f.lensFitted && f.oiled) say(s, LINES.lookLampReady);
      else if (f.lensFitted) say(s, LINES.lookLampLens);
      else say(s, LINES.lookLampDark);
      break;
    }
    case 'logbook': case 'desk': {
      if (!f.readLogbook) {
        f.readLogbook = true;
        say(s, LINES.lookLogbook);
      } else say(s, LINES.lookLogbookAgain);
      if (hotspot.id === 'desk') takeFromDesk(world);
      break;
    }
    case 'rug': {
      if (!f.hasKey) {
        f.hasKey = true;
        s.inventory.push('key');
        say(s, LINES.takeKey);
      } else say(s, LINES.lookRugAfter);
      break;
    }
    case 'chest': {
      if (!f.chestOpen) {
        flash(s, LINES.needKeyFirst);
      } else if (!f.hasLens) {
        f.hasLens = true;
        s.inventory.push('lens');
        say(s, LINES.takeLens);
      } else say(s, LINES.lookChestOpen);
      break;
    }
    case 'drum': {
      if (!f.hasOilcan) say(s, LINES.lookDrum);
      else if (!f.canFull) {
        f.canFull = true;
        flash(s, 'You fill the oil can from the drum. It sloshes, full.');
      } else say(s, LINES.lookDrum);
      break;
    }
    case 'window': say(s, LINES.lookWindow); break;
    default: say(s, LINES.lookLampDark);
  }
}

/** The desk gives up its oil can and matches the first time Mira looks at it. */
function takeFromDesk(world) {
  const s = world.state;
  const f = s.flags;
  if (!f.hasOilcan) {
    f.hasOilcan = true;
    s.inventory.push('oilcan');
    say(s, LINES.takeOilcan);
  }
  if (!f.hasMatches) {
    f.hasMatches = true;
    s.inventory.push('matches');
    say(s, LINES.takeMatches);
  }
}

/** Use an inventory item on a hotspot. The lamp only wakes in order. */
function useItemOn(world, item, target) {
  const s = world.state;
  const f = s.flags;
  if (item === 'key' && target === 'chest') {
    if (f.chestOpen) { say(s, LINES.lookChestOpen); return; }
    f.chestOpen = true;
    say(s, LINES.useKeyChest);
    return;
  }
  if (item === 'lens' && target === 'lamp') {
    if (f.lampLit) { say(s, LINES.lookLampLit); return; }
    if (f.lensFitted) { say(s, LINES.lookLampLens); return; }
    f.lensFitted = true;
    s.inventory = s.inventory.filter((id) => id !== 'lens');
    say(s, LINES.useLensLamp);
    return;
  }
  if (item === 'oilcan' && target === 'lamp') {
    if (!f.canFull) { flash(s, LINES.canEmpty); return; }
    if (!f.lensFitted) { flash(s, LINES.lampNeedsLens); return; }
    if (f.oiled) { say(s, LINES.lookLampReady); return; }
    f.oiled = true;
    say(s, LINES.useOilLamp);
    return;
  }
  if (item === 'matches' && target === 'lamp') {
    if (!f.lensFitted) { flash(s, LINES.lampNeedsLens); return; }
    if (!f.oiled) { flash(s, LINES.lampNeedsOil); return; }
    if (f.lampLit) { say(s, LINES.lookLampLit); return; }
    f.lampLit = true;
    s.inventory = s.inventory.filter((id) => id !== 'matches');
    say(s, LINES.lightLamp);
    setTimeout(() => endGame(world), 2600);
    return;
  }
  flash(s, LINES.wrongUse);
}

function flash(s, text) {
  s.message = text;
  s.messageTimer = 2.2;
}

function endGame(world) {
  const s = world.state;
  if (!s.flags.lampLit) return;
  s.screen = SCREEN_END;
  s.dialogue = [...LINES.ending];
  s.dialogueTimer = 0;
  say(s, null);
}

/** Start the game from the title screen. */
export function startGame(world) {
  const s = world.state;
  if (s.screen !== SCREEN_TITLE) return;
  s.screen = SCREEN_PLAY;
  s.dialogue = [...LINES.intro];
  s.dialogueTimer = 0;
  say(s, null);
}

/** Click an inventory item: hold it out to use, or put it back. */
export function clickInventory(world, itemId) {
  const s = world.state;
  if (s.screen !== SCREEN_PLAY) return;
  s.selectedItem = s.selectedItem === itemId ? null : itemId;
}
