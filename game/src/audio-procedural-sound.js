// Procedural WebAudio: footsteps, bicycle bell, boat horn, landmark bell,
// coins and a gentle generative harbor ambience. No audio files, no network.

export function createProceduralAudio() {
  let ctx = null;
  let master = null;
  let ambientTimer = 0;

  function unlock() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain();
      master.gain.value = 0.5;
      master.connect(ctx.destination);
    } catch { ctx = null; }
  }

  function tone(freq, dur, type = 'sine', vol = 0.2, slideTo = null, delay = 0) {
    if (!ctx) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain); gain.connect(master);
    osc.start(t0); osc.stop(t0 + dur + 0.05);
  }

  function noiseBurst(dur, vol, filterFreq) {
    if (!ctx) return;
    const len = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass'; filter.frequency.value = filterFreq;
    const gain = ctx.createGain(); gain.gain.value = vol;
    src.connect(filter); filter.connect(gain); gain.connect(master);
    src.start();
  }

  return {
    unlock,
    step() { noiseBurst(0.07, 0.05, 700); },
    splash() { noiseBurst(0.22, 0.1, 1200); },
    bell() { tone(1318, 0.5, 'sine', 0.22); tone(1975, 0.4, 'sine', 0.12, null, 0.02); },
    bikeBell() { tone(2093, 0.28, 'triangle', 0.2); tone(2093, 0.28, 'triangle', 0.16, null, 0.16); },
    horn() { tone(196, 0.7, 'sawtooth', 0.14, 185); tone(147, 0.7, 'sawtooth', 0.1, 139); },
    coin() { tone(1568, 0.12, 'square', 0.08); tone(2093, 0.22, 'square', 0.08, null, 0.08); },
    chime() { [880, 1108, 1318, 1760].forEach((f, i) => tone(f, 0.5, 'sine', 0.14, null, i * 0.09)); },
    deliver() { [659, 880, 1318].forEach((f, i) => tone(f, 0.45, 'triangle', 0.18, null, i * 0.11)); },
    thunder() { noiseBurst(1.4, 0.24, 220); },
    updateAmbient(dt, stormFrac) {
      if (!ctx) return;
      ambientTimer -= dt;
      if (ambientTimer > 0) return;
      ambientTimer = 3.2;
      // Slow harbor pad: two detuned sines on a pentatonic step.
      const notes = [262, 294, 330, 392, 440];
      const base = notes[Math.floor(Math.random() * notes.length)];
      tone(base, 3.4, 'sine', 0.045);
      tone(base * 1.5, 3.4, 'sine', 0.03, null, 0.4);
      if (stormFrac < 0.3 && Math.random() < 0.4) noiseBurst(1.1, 0.05, 500); // distant rain wash
    },
  };
}
