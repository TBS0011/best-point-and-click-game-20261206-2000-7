// Headless logic tests for The Last Light of Gull Rock.
//
// Runs the real game logic (game/src/world.js) in Node, with no browser and
// no canvas: Mira walks, clicks hotspots and uses inventory items, and the
// test reads the flags, inventory and messages the room gives back.
// The 16 checks cover the full puzzle chain in order (lens, then oil, then
// flame) and the wrong orders, which the game must refuse with the story's
// own reasons.
//
// Run:  node tests/logic-test.mjs        (Node 22, standard library only)
import { createWorld, startGame, clickHotspot, clickInventory, stepWorld } from '../game/src/world.js';
import { createRandom } from '../game/src/random.js';
import { HOTSPOTS } from '../game/src/config.js';

const STEP = 1 / 60;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let passed = 0;
let failed = 0;
function check(name, cond) {
  if (cond) {
    passed += 1;
    console.log(`PASS ${passed + failed}: ${name}`);
  } else {
    failed += 1;
    console.log(`FAIL ${passed + failed}: ${name}`);
  }
}

function fresh() {
  const world = createWorld(createRandom(20261207));
  startGame(world);
  return world;
}

function hotspot(id) {
  const h = HOTSPOTS.find((x) => x.id === id);
  if (!h) throw new Error(`no hotspot ${id}`);
  return h;
}

// Step the world until Mira arrives where she was sent (her pending action
// runs on arrival), or fail loudly instead of hanging.
function arrive(world) {
  let n = 0;
  while (world.state.mira.targetX !== null && n < 900) {
    stepWorld(world, STEP);
    n += 1;
  }
  if (world.state.mira.targetX !== null) throw new Error('Mira never arrived');
}

// Step until the dialogue queue is empty; dialogueLine then holds the last
// line the room said.
function drainDialogue(world) {
  let n = 0;
  while (world.state.dialogue.length > 0 && n < 3000) {
    stepWorld(world, STEP);
    n += 1;
  }
  if (world.state.dialogue.length > 0) throw new Error('dialogue never drained');
}

function click(world, id) {
  clickHotspot(world, hotspot(id));
  arrive(world);
}

function use(world, item, target) {
  clickInventory(world, item);
  click(world, target);
}

// --- The full chain, in order: lens, then oil, then flame. ---
{
  const w = fresh();
  check('1. game starts on the play screen with an empty pack', w.state.screen === 'play' && w.state.inventory.length === 0);

  click(w, 'tomas');
  drainDialogue(w);
  check('2. Tomas first visit tells the whole story (storm cracked the lens)', w.state.flags.metTomas && w.state.dialogueLine.includes('storm cracked the lens'));

  click(w, 'tomas');
  drainDialogue(w);
  check('3. Tomas remembers: second visit points at the logbook, never repeats the first story',
    w.state.dialogueLine.includes('logbook') && !w.state.dialogueLine.includes('storm cracked the lens'));

  click(w, 'desk');
  check('4. logbook read; desk gives up the oil can and the matches',
    w.state.flags.readLogbook && w.state.inventory.includes('oilcan') && w.state.inventory.includes('matches'));

  click(w, 'rug');
  check('5. key found under the rug', w.state.flags.hasKey && w.state.inventory.includes('key'));

  use(w, 'key', 'chest');
  check('6. brass key opens the sea-chest', w.state.flags.chestOpen);

  click(w, 'chest');
  check('7. spare lens taken from the chest', w.state.flags.hasLens && w.state.inventory.includes('lens'));

  click(w, 'drum');
  check('8. oil can filled at the drum', w.state.flags.canFull);

  use(w, 'lens', 'lamp');
  check('9. lens fitted to the lamp and leaves the pack', w.state.flags.lensFitted && !w.state.inventory.includes('lens'));

  use(w, 'oilcan', 'lamp');
  check('10. oil poured into the lamp', w.state.flags.oiled);

  use(w, 'matches', 'lamp');
  await sleep(2800); // the ending waits 2.6 s for the beam to turn
  check('11. match lights the lamp and ends the game on the ending screen',
    w.state.flags.lampLit && w.state.screen === 'end');
}

// --- Wrong orders, refused with the story's own reasons. ---
{
  const w = fresh();
  click(w, 'desk');
  use(w, 'matches', 'lamp');
  check('12. matches before the lens: refused, the frame is empty',
    !w.state.flags.lampLit && w.state.message.includes('frame is empty'));
}
{
  const w = fresh();
  click(w, 'desk');
  use(w, 'oilcan', 'lamp');
  check('13. oil can before filling: refused, fill it at the drum first',
    !w.state.flags.oiled && w.state.message.includes('Fill it at the oil drum'));
}
{
  const w = fresh();
  click(w, 'desk');
  click(w, 'drum');
  use(w, 'oilcan', 'lamp');
  check('14. oil before the lens: refused, the frame is empty',
    w.state.flags.canFull && !w.state.flags.oiled && w.state.message.includes('frame is empty'));
}
{
  const w = fresh();
  click(w, 'chest');
  check('15. chest before the key: locked, waits for a key',
    !w.state.flags.chestOpen && w.state.message.includes('Locked'));
}
{
  const w = fresh();
  click(w, 'desk');
  click(w, 'rug');
  use(w, 'key', 'chest');
  click(w, 'chest');
  use(w, 'lens', 'lamp');
  use(w, 'matches', 'lamp');
  check('16. matches after the lens but before oil: refused, the lamp needs oil first',
    w.state.flags.lensFitted && !w.state.flags.lampLit && w.state.message.includes('needs oil first'));
}

console.log(`\n${passed} passed, ${failed} failed, ${passed + failed} checks total.`);
process.exit(failed ? 1 : 0);
