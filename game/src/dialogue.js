// Every line anyone says in Gull Rock, and what Old Tomas remembers.
// Tomas is the game's memory: his lines change with what Mira has already done,
// so a second visit to him never repeats the first.
export const LINES = {
  intro: [
    'Mira: The storm took the light at dusk. If no ship sees Gull Rock tonight, someone will not come home.',
    'Tomas: Then you had better be the keeper tonight, girl. The lamp is yours to wake.',
  ],
  lookLampDark: 'The Great Lamp stands dark. Its lens is cracked clean through — storm did that, an hour ago.',
  lookLampLens: 'The spare lens is fitted. The lamp only waits for oil and a flame.',
  lookLampReady: 'Oil in, lens in. One match, and Gull Rock shines again.',
  lookLampLit: 'The lamp turns, slow and gold, throwing its beam across the black water. It works. It works!',
  lookLogbook: 'The logbook lies open. Last entry, in Tomas’s hand: “Key sleeps beneath the woven gulls.”',
  lookLogbookAgain: '“Key sleeps beneath the woven gulls.” The woven gulls — the rug, of course.',
  lookChestLocked: 'The sea-chest is locked tight. Brass lock, salt-worn. It needs a key.',
  lookChestOpen: 'The sea-chest stands open. Oilcloth, spare wicks — and the spare lens, safe and sound.',
  lookDrum: 'The oil drum gurgles when you knock it. Plenty of lamp oil left.',
  lookRug: 'A woven rug: grey gulls over a red sea. Something hard lumps beneath one corner.',
  lookRugAfter: 'The rug lies flat now. The gulls keep their secret no longer.',
  lookWindow: 'Rain hammers the glass. Somewhere out there a ship is feeling for the shore.',
  lookDesk: 'The desk holds the logbook, an oil can, and a box of storm matches.',
  lookTomas: 'Old Tomas, forty years a keeper, warming his hands by the stove.',
  takeKey: 'Mira: Got it — the brass key, warm from the rug. Tomas hid it well.',
  takeLens: 'Mira: The spare lens! Wrapped in oilcloth, not a scratch on it.',
  takeOilcan: 'Mira: Oil can, half full. Heavy enough to trust.',
  takeMatches: 'Mira: Storm matches. These light even in the wind.',
  needKeyFirst: 'Locked. Whatever is inside will have to wait for a key.',
  useKeyChest: 'The key turns with a soft click. The sea-chest sighs open.',
  useLensLamp: 'The spare lens slides into the lamp’s brass frame and seats with a small, sure thunk.',
  useOilLamp: 'You pour the oil in, slow and steady. The lamp drinks it down.',
  lightLamp: 'The match flares — and the Great Lamp wakes, gold spilling across the sea.',
  lampNeedsLens: 'The lamp’s frame is empty. No lens, no light — the flame would scatter.',
  lampNeedsOil: 'The lens is in, but the reservoir is dry. The lamp needs oil first.',
  canEmpty: 'The can is empty. Fill it at the oil drum first.',
  wrongUse: 'That does not belong there.',
  walkOnly: 'Mira picks her way across the lamproom floor.',
  ending: [
    'Mira: There. Gull Rock shines again.',
    'Tomas: Forty years, and I never saw the light come back so pretty. You are the keeper now, Mira.',
    'The beam turns over the black water — and somewhere out in the storm, a ship turns for home.',
  ],
};

// What Tomas says, by what Mira has already done. He never repeats himself:
// each visit moves one step down the list he remembers.
export function tomasLine(flags) {
  if (flags.lampLit) return 'Tomas: Listen to her hum. That is the sound of ships coming home, Mira.';
  if (flags.lensFitted && flags.oiled) return 'Tomas: Lens in, oil in. Light her, girl — the sea is waiting.';
  if (flags.lensFitted) return 'Tomas: Lens fitted, good. Now oil — the drum by the door, and mind you pour slow.';
  if (flags.hasLens) return 'Tomas: You found the lens! Fit it to the lamp, then oil, then flame. In that order, mind.';
  if (flags.hasKey) return 'Tomas: The key! I knew the gulls would keep it. The chest, girl — the lens is in the chest.';
  if (flags.metTomas) return 'Tomas: The logbook, Mira. I wrote where the key sleeps. Read it, then look under the rug.';
  return 'Tomas: Ah, Mira. The storm cracked the lens an hour ago, and the spare is locked in my sea-chest. The key? I hid it where only the logbook remembers. Start there.';
}
