// The screenshot scenes behind ?shot=start|play|end. Each one sets the real
// game state — the same flags, inventory and dialogue a player would reach —
// then lets the loop paint it, so the frame is what the game really looks like
// at that moment, and the same seed always gives the same frame.
import { SCREEN_END, SCREEN_PLAY } from './world.js';
import { LINES } from './dialogue.js';

/** Stage `name` on `world` and return the screen to draw over it. */
export function stageShot(name, world) {
  const s = world.state;
  if (name === 'play') {
    s.screen = SCREEN_PLAY;
    s.flags.metTomas = true;
    s.flags.readLogbook = true;
    s.flags.hasKey = true;
    s.flags.chestOpen = true;
    s.flags.hasLens = true;
    s.flags.lensFitted = true;
    s.flags.hasOilcan = true;
    s.flags.hasMatches = true;
    s.inventory = ['key', 'oilcan', 'matches'];
    s.mira.x = 560;
    s.mira.targetX = null;
    s.mira.walking = false;
    s.dialogue = [];
    s.dialogueLine = 'Tomas: Lens fitted, good. Now oil — the drum by the door, and mind you pour slow.';
    s.dialogueTimer = 999;
    return SCREEN_PLAY;
  }
  if (name === 'end') {
    s.screen = SCREEN_END;
    s.flags.metTomas = true;
    s.flags.readLogbook = true;
    s.flags.hasKey = true;
    s.flags.chestOpen = true;
    s.flags.hasLens = true;
    s.flags.lensFitted = true;
    s.flags.hasOilcan = true;
    s.flags.hasMatches = true;
    s.flags.canFull = true;
    s.flags.oiled = true;
    s.flags.lampLit = true;
    s.lampGlow = 1;
    s.inventory = ['key', 'oilcan'];
    s.mira.x = 640;
    s.mira.targetX = null;
    s.mira.walking = false;
    s.dialogue = [];
    s.dialogueLine = 'The lamp turns, slow and gold, throwing its beam across the black water. It works. It works!';
    s.dialogueTimer = 999;
    return SCREEN_END;
  }
  // start: the title screen over the fresh room.
  s.dialogue = [];
  s.dialogueLine = '';
  return s.screen;
}

export { LINES };
