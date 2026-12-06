// Sound, synthesized in the browser: no audio files, nothing to load.
// A soft wind under everything, a blip for a click, a chime for a find,
// and a little rising figure when the lamp wakes.
export function createAudio() {
  let ctx = null;
  let wind = null;

  function ensure() {
    if (ctx) return ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
      // Wind: looped noise through a low filter, very quiet.
      const len = ctx.sampleRate * 2;
      const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 320;
      const gain = ctx.createGain();
      gain.gain.value = 0.035;
      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start();
      wind = { src, gain };
    } catch {
      ctx = null;
    }
    return ctx;
  }

  function tone(freq, start, dur, type, vol) {
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0, ctx.currentTime + start);
    gain.gain.linearRampToValueAtTime(vol, ctx.currentTime + start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime + start);
    osc.stop(ctx.currentTime + start + dur + 0.05);
  }

  return {
    blip(kind) {
      const ac = ensure();
      if (!ac) return;
      if (ac.state === 'suspended') void ac.resume();
      if (kind === 'click') tone(660, 0, 0.09, 'sine', 0.12);
      else if (kind === 'pick') {
        tone(523, 0, 0.12, 'sine', 0.12);
        tone(784, 0.08, 0.16, 'sine', 0.12);
      } else if (kind === 'start') {
        tone(392, 0, 0.2, 'triangle', 0.1);
        tone(523, 0.12, 0.24, 'triangle', 0.1);
      } else if (kind === 'lamp') {
        [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.12, 0.5, 'triangle', 0.12));
      }
      if (wind) wind.gain.gain.value = 0.035;
    },
  };
}
