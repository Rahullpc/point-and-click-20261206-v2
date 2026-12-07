// The Last Order at Warung Senja — v2. Every sound is synthesized live with
// WebAudio: a pentatonic pluck loop for the night, a sizzle for the wok, a
// meow for Mimi, a chime for a served dish. No audio files, no network.
// The AudioContext is only created after the first click, as browsers require.
const PENTA = [262, 294, 330, 392, 440, 523, 587];

export function createAudio() {
  let ctx = null;
  let master = null;
  let muted = false;
  let loopTimer = null;
  let loopStep = 0;

  function ensure() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.5;
    master.connect(ctx.destination);
    startLoop();
  }

  function tone(freq, dur, type, vol, when = 0, slideTo = 0) {
    if (!ctx || muted) return;
    const t0 = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function noise(dur, vol, filterFreq, when = 0) {
    if (!ctx || muted) return;
    const t0 = ctx.currentTime + when;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filt = ctx.createBiquadFilter();
    filt.type = 'lowpass';
    filt.frequency.value = filterFreq;
    const g = ctx.createGain();
    g.gain.value = vol;
    src.connect(filt);
    filt.connect(g);
    g.connect(master);
    src.start(t0);
  }

  // A slow pentatonic pluck, one note every ~0.9 s, like a kroncong guitar
  // drifting from the radio across the street.
  function startLoop() {
    if (loopTimer !== null) return;
    loopTimer = window.setInterval(() => {
      if (muted || !ctx || document.hidden) return;
      const idx = [0, 2, 4, 3, 5, 4, 2, 1][loopStep % 8];
      tone(PENTA[idx], 1.4, 'triangle', 0.05);
      if (loopStep % 4 === 2) tone(PENTA[idx] / 2, 1.8, 'sine', 0.035);
      loopStep += 1;
    }, 900);
  }

  return {
    ensure,
    get muted() {
      return muted;
    },
    setMuted(m) {
      muted = m;
      if (master) master.gain.value = m ? 0 : 0.5;
    },
    click() {
      tone(660, 0.07, 'square', 0.05);
    },
    pickup() {
      tone(523, 0.12, 'triangle', 0.09);
      tone(784, 0.16, 'triangle', 0.07, 0.07);
    },
    chime() {
      tone(523, 0.5, 'sine', 0.1);
      tone(659, 0.5, 'sine', 0.09, 0.1);
      tone(784, 0.8, 'sine', 0.1, 0.2);
    },
    sizzle() {
      noise(1.6, 0.16, 5200);
      tone(180, 0.5, 'sawtooth', 0.03, 0, 90);
    },
    meow() {
      tone(620, 0.45, 'sine', 0.1, 0, 940);
      tone(700, 0.35, 'sine', 0.07, 0.4, 520);
    },
    pour() {
      noise(0.7, 0.09, 1400);
      tone(300, 0.6, 'sine', 0.04, 0.1, 520);
    },
    fire() {
      noise(1.1, 0.12, 900);
      tone(120, 0.7, 'sawtooth', 0.05, 0, 70);
    },
    swing() {
      tone(440, 0.3, 'sine', 0.05, 0, 300);
      tone(330, 0.4, 'sine', 0.04, 0.15, 220);
    },
    unlock() {
      tone(392, 0.1, 'square', 0.06);
      tone(587, 0.14, 'square', 0.06, 0.1);
    },
    step() {
      noise(0.06, 0.05, 700);
    },
  };
}
