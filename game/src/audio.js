// Sound, synthesised with WebAudio and nothing else: no files, no network.
// The context is created on the first user gesture, so the page never asks
// for anything before the player touches it. Every effect is a short envelope
// over one or two oscillators.

const SOUNDS = {
  click: { freq: 660, dur: 0.06, type: 'triangle', gain: 0.12 },
  talk: { freq: 220, dur: 0.09, type: 'sine', gain: 0.1 },
  pickup: { freq: 880, dur: 0.12, type: 'sine', gain: 0.14, slide: 1320 },
  place: { freq: 330, dur: 0.1, type: 'triangle', gain: 0.14, slide: 220 },
  unlock: { freq: 196, dur: 0.16, type: 'square', gain: 0.08, slide: 392 },
  error: { freq: 140, dur: 0.14, type: 'sawtooth', gain: 0.06 },
  spark: { freq: 2400, dur: 0.05, type: 'square', gain: 0.05 },
  ignite: { freq: 330, dur: 0.7, type: 'sawtooth', gain: 0.07, slide: 660 },
  beam: { freq: 110, dur: 1.1, type: 'sine', gain: 0.12, slide: 440 },
};

export function createAudio() {
  let context = null;
  let muted = false;

  function ensure() {
    if (context !== null) return context;
    try {
      const AudioContext = window.AudioContext ?? window.webkitAudioContext;
      context = new AudioContext();
    } catch {
      context = null;
    }
    return context;
  }

  /** Play a named effect; silent when muted or when audio is unavailable. */
  function play(name) {
    if (muted) return;
    const ctx = ensure();
    const spec = SOUNDS[name];
    if (ctx === null || spec === undefined) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = spec.type;
    osc.frequency.setValueAtTime(spec.freq, now);
    if (spec.slide) osc.frequency.exponentialRampToValueAtTime(spec.slide, now + spec.dur);
    gain.gain.setValueAtTime(spec.gain, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + spec.dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + spec.dur + 0.02);
  }

  return {
    play,
    setMuted(value) {
      muted = value;
    },
    isMuted() {
      return muted;
    },
  };
}
