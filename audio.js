/* Vale de Jade audio: generative music per region, synthesized effects and ambience.
   Everything is made with the Web Audio API at runtime; no audio files are shipped. */
(function (root) {
  "use strict";

  // Scales are semitone offsets from the theme root (MIDI note numbers).
  const PENTA = [0, 2, 4, 7, 9],
    MINOR = [0, 3, 5, 7, 10],
    HIRA = [0, 2, 3, 7, 8],
    IWATO = [0, 1, 5, 6, 10],
    DESERT = [0, 1, 4, 7, 8];
  // Each theme: tempo, scale, instruments, percussion pattern (8 eighth notes) and chord roots (scale steps).
  const THEMES = {
    title: { gain: 1.5, root: 62, scale: PENTA, bpm: 66, lead: "pluck", pad: "warm", density: 0.42, chords: [0, 3, 1, 2], perc: null, drone: null, bright: 2600 },
    sanctuary: { gain: 1.6, root: 62, scale: PENTA, bpm: 74, lead: "pluck", pad: "warm", density: 0.55, chords: [0, 3, 1, 2], perc: null, drone: null, bright: 2800 },
    city: { gain: 1.5, root: 67, scale: PENTA, bpm: 98, lead: "pluck", pad: "warm", density: 0.7, chords: [0, 3, 4, 2], perc: "wood", pattern: [1, 0, 0.4, 0, 0.8, 0, 0.4, 0.3], drone: null, bright: 3600 },
    forest: { gain: 1.0, root: 57, scale: MINOR, bpm: 82, lead: "flute", pad: "warm", density: 0.5, chords: [0, 2, 3, 1], perc: "shaker", pattern: [0.5, 0, 0.3, 0, 0.5, 0, 0.3, 0.2], drone: null, bright: 2400 },
    ruins: { gain: 1.2, root: 59, scale: HIRA, bpm: 64, lead: "bell", pad: "glass", density: 0.38, chords: [0, 3, 2, 4], perc: null, drone: 47, bright: 2200 },
    desert: { gain: 1.0, root: 52, scale: DESERT, bpm: 90, lead: "reed", pad: "warm", density: 0.5, chords: [0, 0, 3, 2], perc: "hand", pattern: [1, 0, 0, 0.6, 0, 0.5, 0.7, 0], drone: 40, bright: 2000 },
    frost: { gain: 1.5, root: 69, scale: PENTA, bpm: 60, lead: "bell", pad: "glass", density: 0.33, chords: [0, 2, 3, 1], perc: null, drone: null, bright: 3200 },
    boss: { gain: 1.1, root: 45, scale: IWATO, bpm: 116, lead: "reed", pad: "dark", density: 0.62, chords: [0, 1, 0, 3], perc: "taiko", pattern: [1, 0, 0.6, 0, 1, 0, 0.6, 0.8], drone: 33, bright: 1800 },
    eclipse: { gain: 1.2, root: 50, scale: IWATO, bpm: 56, lead: "reed", pad: "dark", density: 0.34, chords: [0, 1, 3, 0], perc: "taiko", pattern: [1, 0, 0, 0, 0.5, 0, 0, 0], drone: 38, bright: 1300 },
  };
  const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);

  let ctx = null,
    master,
    musicBus,
    sfxBus,
    ambBus,
    reverb,
    noise,
    timer = null,
    analyser = null;
  const settings = Object.assign(
    { enabled: true, music: 0.7, sfx: 0.8 },
    (() => {
      try {
        return JSON.parse(localStorage.getItem("valeDeJade.audio") || "{}");
      } catch (e) {
        return {};
      }
    })(),
  );
  const state = { zone: "title", theme: THEMES.title, night: 0, combat: 0, paused: false, step: 0, next: 0, motif: [], deg: 2, bar: 0 };
  let drone = null,
    wind = null,
    pendingZone = null,
    swapAt = 0,
    lastBird = 0,
    lastCricket = 0;

  function save() {
    try {
      localStorage.setItem("valeDeJade.audio", JSON.stringify(settings));
    } catch (e) {}
  }
  function impulse(seconds, decay) {
    const len = Math.floor(ctx.sampleRate * seconds),
      buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
    return buf;
  }
  function init() {
    if (ctx) return true;
    const AC = root.AudioContext || root.webkitAudioContext;
    if (!AC) return false;
    try {
      ctx = new AC();
    } catch (e) {
      return false;
    }
    master = ctx.createGain();
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 3;
    analyser = ctx.createAnalyser();
    analyser.fftSize = 2048;
    master.connect(comp).connect(analyser).connect(ctx.destination);
    reverb = ctx.createConvolver();
    reverb.buffer = impulse(2.8, 2.6);
    const wet = ctx.createGain();
    wet.gain.value = 0.32;
    reverb.connect(wet).connect(master);
    musicBus = ctx.createGain();
    sfxBus = ctx.createGain();
    ambBus = ctx.createGain();
    for (const b of [musicBus, sfxBus, ambBus]) b.connect(master);
    noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const nd = noise.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    applyVolumes();
    state.next = ctx.currentTime + 0.1;
    timer = setInterval(schedule, 60);
    startWind();
    return true;
  }
  const musicLevel = () => settings.music * 0.8 * (state.theme.gain || 1);
  function applyVolumes() {
    if (!ctx) return;
    const t = ctx.currentTime,
      on = settings.enabled ? 1 : 0,
      duck = state.paused ? 0.45 : 1;
    master.gain.setTargetAtTime(on, t, 0.08);
    musicBus.gain.setTargetAtTime(musicLevel() * duck, t, 0.3);
    sfxBus.gain.setTargetAtTime(settings.sfx * 0.9, t, 0.05);
    ambBus.gain.setTargetAtTime(settings.sfx * 0.5 * duck, t, 0.3);
  }
  // ---------- small building blocks ----------
  function env(g, t, a, peak, d) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  }
  function out(node, bus, send = 0.3) {
    node.connect(bus);
    if (send > 0) {
      const s = ctx.createGain();
      s.gain.value = send;
      node.connect(s).connect(reverb);
    }
  }
  function osc(type, f, t, dur, peak, bus, send, a = 0.005, detune = 0) {
    const o = ctx.createOscillator(),
      g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    o.detune.value = detune;
    env(g, t, a, peak, dur);
    o.connect(g);
    out(g, bus, send);
    o.start(t);
    o.stop(t + a + dur + 0.05);
    return o;
  }
  function noiseHit(t, dur, peak, type, freq, q, bus, send = 0.2, a = 0.002) {
    const s = ctx.createBufferSource(),
      f = ctx.createBiquadFilter(),
      g = ctx.createGain();
    s.buffer = noise;
    s.playbackRate.value = 0.8 + Math.random() * 0.4;
    f.type = type;
    f.frequency.setValueAtTime(freq, t);
    f.Q.value = q;
    env(g, t, a, peak, dur);
    s.connect(f).connect(g);
    out(g, bus, send);
    s.start(t, Math.random() * 1.5);
    s.stop(t + a + dur + 0.05);
    return f;
  }
  // ---------- instruments ----------
  const INSTR = {
    // Plucked zither: bright attack, falling filter and a tiny pitch bend.
    pluck(f, t, v, bus, bright) {
      const o = ctx.createOscillator(),
        o2 = ctx.createOscillator(),
        flt = ctx.createBiquadFilter(),
        g = ctx.createGain();
      o.type = "triangle";
      o2.type = "sawtooth";
      o.frequency.setValueAtTime(f * 1.012, t);
      o.frequency.exponentialRampToValueAtTime(f, t + 0.06);
      o2.frequency.setValueAtTime(f, t);
      const g2 = ctx.createGain();
      g2.gain.value = 0.25;
      flt.type = "lowpass";
      flt.frequency.setValueAtTime(bright * 1.6, t);
      flt.frequency.exponentialRampToValueAtTime(500, t + 0.9);
      env(g, t, 0.004, 0.22 * v, 1.4);
      o.connect(flt);
      o2.connect(g2).connect(flt);
      flt.connect(g);
      out(g, bus, 0.35);
      for (const x of [o, o2]) {
        x.start(t);
        x.stop(t + 1.5);
      }
    },
    // Bamboo flute: soft attack, delayed vibrato and a breath of noise.
    flute(f, t, v, bus, bright, len = 0.6) {
      const o = ctx.createOscillator(),
        lfo = ctx.createOscillator(),
        lg = ctx.createGain(),
        g = ctx.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(f, t);
      lfo.frequency.value = 5.2;
      lg.gain.setValueAtTime(0, t);
      lg.gain.linearRampToValueAtTime(f * 0.006, t + 0.35);
      lfo.connect(lg).connect(o.frequency);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.16 * v, t + 0.09);
      g.gain.setValueAtTime(0.16 * v, t + len);
      g.gain.exponentialRampToValueAtTime(0.0001, t + len + 0.35);
      o.connect(g);
      out(g, bus, 0.45);
      o.start(t);
      lfo.start(t);
      o.stop(t + len + 0.45);
      lfo.stop(t + len + 0.45);
      noiseHit(t, 0.12, 0.025 * v, "bandpass", f * 2, 2, bus, 0.2, 0.03);
    },
    // Temple bell: inharmonic partials with long decay.
    bell(f, t, v, bus) {
      [
        [1, 0.16, 2.4],
        [2.76, 0.06, 1.2],
        [5.4, 0.03, 0.6],
        [0.5, 0.05, 2.8],
      ].forEach(([r, a, d]) => osc("sine", f * r, t, d, a * v, bus, 0.55, 0.003));
    },
    // Reed: filtered sawtooth with slow swell.
    reed(f, t, v, bus, bright, len = 0.55) {
      const o = ctx.createOscillator(),
        flt = ctx.createBiquadFilter(),
        g = ctx.createGain();
      o.type = "sawtooth";
      o.frequency.setValueAtTime(f, t);
      flt.type = "lowpass";
      flt.frequency.value = Math.min(bright, f * 4);
      flt.Q.value = 3;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.09 * v, t + 0.12);
      g.gain.setValueAtTime(0.09 * v, t + len);
      g.gain.exponentialRampToValueAtTime(0.0001, t + len + 0.4);
      o.connect(flt).connect(g);
      out(g, bus, 0.4);
      o.start(t);
      o.stop(t + len + 0.5);
    },
  };
  function pad(kind, notes, t, len, bus) {
    const peak = kind === "dark" ? 0.05 : 0.04;
    for (const n of notes)
      for (const det of [-7, 7]) {
        const o = ctx.createOscillator(),
          flt = ctx.createBiquadFilter(),
          g = ctx.createGain();
        o.type = kind === "glass" ? "sine" : "triangle";
        o.frequency.value = midi(n);
        o.detune.value = det;
        flt.type = "lowpass";
        flt.frequency.value = kind === "dark" ? 500 : 1300;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(peak, t + len * 0.35);
        g.gain.exponentialRampToValueAtTime(0.0001, t + len + 1.2);
        o.connect(flt).connect(g);
        out(g, bus, 0.6);
        o.start(t);
        o.stop(t + len + 1.3);
      }
  }
  function perc(kind, t, v, bus) {
    if (kind === "wood") {
      osc("sine", 820, t, 0.07, 0.12 * v, bus, 0.2);
      noiseHit(t, 0.03, 0.05 * v, "bandpass", 2400, 4, bus, 0.1);
    } else if (kind === "shaker") noiseHit(t, 0.05, 0.035 * v, "highpass", 6000, 1, bus, 0.15);
    else if (kind === "hand") {
      const o = osc("sine", 190, t, 0.25, 0.2 * v, bus, 0.25);
      o.frequency.exponentialRampToValueAtTime(95, t + 0.2);
      noiseHit(t, 0.04, 0.05 * v, "bandpass", 900, 2, bus, 0.1);
    } else if (kind === "taiko") {
      const o = osc("sine", 95, t, 0.7, 0.4 * v, bus, 0.35);
      o.frequency.exponentialRampToValueAtTime(42, t + 0.5);
      noiseHit(t, 0.12, 0.12 * v, "lowpass", 600, 1, bus, 0.2);
    }
  }
  // ---------- generative music ----------
  function newMotif(th) {
    const m = [];
    let d = state.deg;
    for (let i = 0; i < 8; i++) {
      const strong = i % 2 === 0;
      if (Math.random() < (strong ? 0.85 : 0.45)) {
        d = Math.max(0, Math.min(9, d + [-2, -1, -1, 0, 1, 1, 2][Math.floor(Math.random() * 7)]));
        m.push(d);
      } else m.push(null);
    }
    state.deg = d;
    return m;
  }
  function noteOf(th, deg, octave = 0) {
    const s = th.scale;
    return th.root + s[deg % s.length] + 12 * (Math.floor(deg / s.length) + octave);
  }
  function schedule() {
    if (!ctx || !settings.enabled || ctx.state !== "running") return;
    const now = ctx.currentTime;
    if (pendingZone && now >= swapAt) switchTheme();
    if (state.next < now - 0.5) state.next = now + 0.05;
    while (state.next < now + 0.25) {
      playStep(state.next);
      const th = state.theme,
        bpm = th.bpm * (state.night > 0.5 ? 0.92 : 1) * (1 + state.combat * 0.12);
      state.next += 30 / bpm;
    }
    ambience(now);
  }
  function playStep(t) {
    const th = state.theme,
      s = state.step % 8,
      bus = musicBus,
      beat = 30 / th.bpm;
    if (s === 0) {
      state.bar++;
      if (state.bar % 4 === 1 || !state.motif.length) state.motif = newMotif(th);
      if (state.bar % 2 === 1) {
        const c = th.chords[Math.floor(state.bar / 2) % th.chords.length];
        pad(th.pad, [noteOf(th, c, -1), noteOf(th, c + 2, -1), noteOf(th, c + 4, -1)], t, beat * 16, bus);
      }
      const c = th.chords[Math.floor(state.bar / 2) % th.chords.length];
      INSTR.pluck(midi(noteOf(th, c, -2)), t, 0.8, bus, 900);
    }
    if (s === 4 && Math.random() < 0.5) INSTR.pluck(midi(noteOf(th, th.chords[Math.floor(state.bar / 2) % th.chords.length] + 2, -2)), t, 0.5, bus, 900);
    const density = th.density * (state.night > 0.5 ? 0.7 : 1) * (1 + state.combat * 0.4);
    const deg = state.motif[s];
    // Variation: the motif repeats, but a few notes move or rest each time.
    if (deg != null && Math.random() < Math.min(0.95, density + 0.3)) {
      const d = Math.random() < 0.15 ? deg + (Math.random() < 0.5 ? 1 : -1) : deg;
      const f = midi(noteOf(th, Math.max(0, d)));
      INSTR[th.lead](f, t, s % 4 === 0 ? 1 : 0.75, bus, th.bright, beat * 1.6);
    }
    if (th.perc && th.pattern[s]) perc(th.perc, t, th.pattern[s] * (state.night > 0.5 ? 0.6 : 1), bus);
    // Battle layer: drums and a pulse grow with the fight.
    if (state.combat > 0.05) {
      const p = [1, 0, 0, 0.6, 0, 0, 0.8, 0][s];
      if (p) perc("taiko", t, p * state.combat, bus);
      if (s % 2 === 1) noiseHit(t, 0.03, 0.03 * state.combat, "highpass", 7000, 1, bus, 0.05);
    }
    state.step++;
  }
  function switchTheme() {
    const th = THEMES[pendingZone] || THEMES.sanctuary;
    state.zone = pendingZone;
    state.theme = th;
    state.motif = [];
    state.bar = 0;
    state.step = 0;
    pendingZone = null;
    const t = ctx.currentTime;
    musicBus.gain.cancelScheduledValues(t);
    musicBus.gain.setValueAtTime(0.0001, t);
    musicBus.gain.linearRampToValueAtTime(musicLevel() * (state.paused ? 0.45 : 1), t + 2.5);
    setDrone(th.drone);
  }
  function setDrone(note) {
    const t = ctx.currentTime;
    if (drone) {
      const d = drone;
      d.g.gain.setTargetAtTime(0.0001, t, 0.8);
      setTimeout(() => d.o.forEach((o) => o.stop()), 4000);
      drone = null;
    }
    if (note == null) return;
    const g = ctx.createGain(),
      flt = ctx.createBiquadFilter();
    flt.type = "lowpass";
    flt.frequency.value = 420;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.setTargetAtTime(0.05, t, 1.5);
    const o = [0, 7, 12].map((iv, i) => {
      const x = ctx.createOscillator();
      x.type = i ? "triangle" : "sawtooth";
      x.frequency.value = midi(note + iv);
      x.detune.value = (i - 1) * 6;
      x.connect(flt);
      x.start(t);
      return x;
    });
    flt.connect(g);
    out(g, musicBus, 0.5);
    drone = { o, g };
  }
  // ---------- ambience ----------
  function startWind() {
    const s = ctx.createBufferSource(),
      f = ctx.createBiquadFilter(),
      g = ctx.createGain(),
      lfo = ctx.createOscillator(),
      lg = ctx.createGain();
    s.buffer = noise;
    s.loop = true;
    f.type = "bandpass";
    f.frequency.value = 420;
    f.Q.value = 0.7;
    lfo.frequency.value = 0.07;
    lg.gain.value = 220;
    lfo.connect(lg).connect(f.frequency);
    g.gain.value = 0.05;
    s.connect(f).connect(g).connect(ambBus);
    s.start();
    lfo.start();
    wind = { g, f };
  }
  function ambience(now) {
    const z = state.zone;
    if (wind) wind.g.gain.setTargetAtTime(z === "frost" || z === "eclipse" ? 0.09 : z === "city" ? 0.025 : 0.05, now, 1);
    const outdoors = !["city", "title", "eclipse"].includes(z);
    if (outdoors && state.night < 0.5 && now - lastBird > 3 + Math.random() * 6) {
      lastBird = now;
      const t = now + 0.1,
        base = 2200 + Math.random() * 1600,
        n = 2 + Math.floor(Math.random() * 3);
      for (let i = 0; i < n; i++) {
        const o = osc("sine", base, t + i * 0.13, 0.08, 0.018, ambBus, 0.4, 0.01);
        o.frequency.exponentialRampToValueAtTime(base * (1.25 + Math.random() * 0.3), t + i * 0.13 + 0.07);
      }
    }
    if (state.night > 0.5 && z !== "title" && now - lastCricket > 0.9 + Math.random()) {
      lastCricket = now;
      for (let i = 0; i < 3; i++) osc("square", 4300, now + 0.1 + i * 0.045, 0.02, 0.006, ambBus, 0.2, 0.002);
    }
  }
  // ---------- sound effects ----------
  const SFX = {
    attack(o) {
      const t = ctx.currentTime;
      if (o.cls === "mage" || o.cls === "summoner") {
        const f = o.cls === "mage" ? 880 : 330;
        const x = osc(o.cls === "mage" ? "sine" : "sawtooth", f, t, 0.3, 0.07, sfxBus, 0.4, 0.01);
        x.frequency.exponentialRampToValueAtTime(f * (o.cls === "mage" ? 2 : 0.5), t + 0.25);
        noiseHit(t, 0.2, 0.04, "bandpass", o.cls === "mage" ? 5000 : 900, 3, sfxBus, 0.4, 0.02);
      } else {
        const f = noiseHit(t, 0.16, 0.12, "bandpass", 1200, 1.2, sfxBus, 0.15, 0.02);
        f.frequency.exponentialRampToValueAtTime(4200, t + 0.14);
      }
    },
    nova(o) {
      const t = ctx.currentTime;
      const x = osc("sine", 140, t, 0.6, 0.25, sfxBus, 0.5, 0.01);
      x.frequency.exponentialRampToValueAtTime(55, t + 0.5);
      const f = noiseHit(t, 0.5, 0.12, "lowpass", 3000, 1, sfxBus, 0.5, 0.01);
      f.frequency.exponentialRampToValueAtTime(300, t + 0.5);
      if (o.cls === "mage") [1046, 1318, 1568].forEach((n, i) => osc("sine", n, t + 0.05 * i, 0.5, 0.04, sfxBus, 0.6));
    },
    hit(o) {
      const t = ctx.currentTime,
        heavy = o.heavy ? 1.5 : 1;
      const x = osc("sine", 210 / heavy, t, 0.12, 0.16 * heavy, sfxBus, 0.1);
      x.frequency.exponentialRampToValueAtTime(70, t + 0.1);
      noiseHit(t, 0.06, 0.09, "bandpass", 1800, 1.5, sfxBus, 0.1);
    },
    defeat() {
      const t = ctx.currentTime;
      [784, 988, 1318].forEach((n, i) => osc("sine", n, t + i * 0.07, 0.45, 0.05, sfxBus, 0.6));
      noiseHit(t, 0.5, 0.04, "highpass", 3000, 1, sfxBus, 0.5, 0.05);
    },
    hurt() {
      const t = ctx.currentTime;
      const x = osc("sawtooth", 160, t, 0.18, 0.09, sfxBus, 0.1);
      x.frequency.exponentialRampToValueAtTime(70, t + 0.16);
      noiseHit(t, 0.1, 0.1, "lowpass", 900, 1, sfxBus, 0.05);
    },
    warn() {
      const t = ctx.currentTime;
      const f = noiseHit(t, 0.35, 0.05, "bandpass", 300, 2, sfxBus, 0.2, 0.15);
      f.frequency.exponentialRampToValueAtTime(900, t + 0.4);
    },
    heal() {
      const t = ctx.currentTime;
      [659, 784, 988, 1318].forEach((n, i) => osc("sine", n, t + i * 0.08, 0.6, 0.05, sfxBus, 0.6, 0.02));
    },
    summon() {
      const t = ctx.currentTime;
      const x = osc("sawtooth", 70, t, 0.8, 0.08, sfxBus, 0.5, 0.15);
      x.frequency.exponentialRampToValueAtTime(140, t + 0.7);
      noiseHit(t, 0.7, 0.06, "bandpass", 500, 3, sfxBus, 0.6, 0.2);
    },
    dodge() {
      const t = ctx.currentTime;
      const f = noiseHit(t, 0.22, 0.09, "bandpass", 600, 1.5, sfxBus, 0.15, 0.03);
      f.frequency.exponentialRampToValueAtTime(2400, t + 0.2);
    },
    potion() {
      const t = ctx.currentTime;
      for (let i = 0; i < 4; i++) {
        const x = osc("sine", 400 + i * 120, t + i * 0.07, 0.07, 0.05, sfxBus, 0.3);
        x.frequency.exponentialRampToValueAtTime(900 + i * 150, t + i * 0.07 + 0.06);
      }
      SFX.heal();
    },
    levelup() {
      const t = ctx.currentTime;
      [523, 659, 784, 1046].forEach((n, i) => {
        osc("triangle", n, t + i * 0.11, 0.5, 0.07, sfxBus, 0.5);
        osc("sine", n * 2, t + i * 0.11, 0.4, 0.03, sfxBus, 0.5);
      });
      INSTR.bell(midi(84), t + 0.5, 1, sfxBus);
    },
    accept() {
      const t = ctx.currentTime;
      INSTR.pluck(midi(67), t, 1, sfxBus, 3000);
      INSTR.pluck(midi(74), t + 0.12, 1, sfxBus, 3000);
    },
    quest() {
      const t = ctx.currentTime;
      [67, 71, 74, 79].forEach((n, i) => INSTR.pluck(midi(n), t + i * 0.1, 1, sfxBus, 3200));
      INSTR.bell(midi(79), t + 0.45, 1.2, sfxBus);
    },
    coin() {
      const t = ctx.currentTime;
      osc("square", 1975, t, 0.06, 0.025, sfxBus, 0.2);
      osc("square", 2637, t + 0.06, 0.18, 0.025, sfxBus, 0.3);
    },
    chime() {
      INSTR.bell(midi(81), ctx.currentTime, 1, sfxBus);
    },
    page() {
      const t = ctx.currentTime;
      noiseHit(t, 0.12, 0.05, "highpass", 2500, 0.7, sfxBus, 0.1, 0.02);
      osc("sine", 1318, t + 0.05, 0.4, 0.03, sfxBus, 0.6);
    },
    open() {
      noiseHit(ctx.currentTime, 0.08, 0.03, "bandpass", 1600, 1, sfxBus, 0.1, 0.01);
    },
    ui() {
      osc("sine", 988, ctx.currentTime, 0.08, 0.04, sfxBus, 0.2);
    },
    step(o) {
      const t = ctx.currentTime;
      if (o.surface === "stone") noiseHit(t, 0.035, 0.035, "bandpass", 2200, 1.5, sfxBus, 0.05);
      else if (o.surface === "snow") noiseHit(t, 0.07, 0.03, "lowpass", 1400, 0.8, sfxBus, 0.02, 0.01);
      else noiseHit(t, 0.05, 0.022, "bandpass", 900, 0.8, sfxBus, 0.02, 0.005);
    },
    chest() {
      const t = ctx.currentTime;
      noiseHit(t, 0.15, 0.06, "lowpass", 700, 1, sfxBus, 0.1, 0.02);
      [784, 988, 1175, 1568].forEach((n, i) => osc("triangle", n, t + 0.15 + i * 0.06, 0.4, 0.04, sfxBus, 0.5));
    },
    fanfare() {
      const t = ctx.currentTime;
      [60, 64, 67, 72, 76, 79].forEach((n, i) => INSTR.pluck(midi(n), t + i * 0.14, 1, sfxBus, 3400));
      pad("warm", [60, 64, 67, 72], t + 0.7, 3, sfxBus);
      INSTR.bell(midi(84), t + 0.8, 1.4, sfxBus);
    },
    echo(o) {
      const th = { root: 69, scale: PENTA };
      [0, 2, 4].forEach((k, i) => INSTR.flute(midi(noteOf(th, (o.id || 0) + k)), ctx.currentTime + 0.05 + i * 0.32, 0.9, sfxBus, 3000, 0.4));
    },
    tone(o) {
      osc("sine", o.f || 660, ctx.currentTime, o.d || 0.12, 0.05, sfxBus, 0.3);
    },
  };
  const lastPlayed = {};
  function play(name, o = {}) {
    if (!settings.enabled || !init() || ctx.state !== "running" || !SFX[name]) return;
    const now = ctx.currentTime;
    // Avoid stacking the same sound many times in one frame (area attacks hit many foes).
    if (lastPlayed[name] && now - lastPlayed[name] < 0.045) return;
    lastPlayed[name] = now;
    try {
      SFX[name](o);
    } catch (e) {}
  }
  function unlock() {
    if (!settings.enabled) return;
    if (init() && ctx.state !== "running") ctx.resume();
  }
  function update(o) {
    if (!ctx) return;
    state.night = o.night || 0;
    const target = o.combat ? 1 : 0;
    state.combat += (target - state.combat) * 0.05;
    if (state.combat < 0.01) state.combat = 0;
    if (o.paused !== state.paused) {
      state.paused = !!o.paused;
      applyVolumes();
    }
    const zone = THEMES[o.zone] ? o.zone : state.zone;
    if (zone === state.zone && pendingZone) {
      // Stepped back before the swap: keep the current theme and bring it back up.
      pendingZone = null;
      musicBus.gain.setTargetAtTime(musicLevel() * (state.paused ? 0.45 : 1), ctx.currentTime, 0.4);
    } else if (zone !== state.zone && zone !== pendingZone) {
      pendingZone = zone;
      swapAt = ctx.currentTime + 1.2;
      musicBus.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.4);
    }
  }
  function set(key, value) {
    settings[key] = key === "enabled" ? !!value : Math.max(0, Math.min(1, Number(value) || 0));
    save();
    if (key === "enabled" && value) unlock();
    applyVolumes();
    // Sound off: stop processing entirely once the fade has finished.
    if (key === "enabled" && !value && ctx) setTimeout(() => !settings.enabled && ctx.state === "running" && ctx.suspend(), 300);
  }
  if (typeof document !== "undefined")
    document.addEventListener("visibilitychange", () => {
      if (!ctx) return;
      if (document.hidden) ctx.suspend();
      else if (settings.enabled) ctx.resume();
    });
  const api = {
    THEMES,
    settings,
    unlock,
    play,
    update,
    set,
    get running() {
      return !!ctx && ctx.state === "running";
    },
    get zone() {
      return state.zone;
    },
    // Read-only levels for checks: running state, zone, battle layer and output loudness.
    inspect() {
      const r = { running: api.running, zone: state.zone, combat: +state.combat.toFixed(2), rms: 0, peak: 0 };
      if (analyser) {
        const d = new Float32Array(analyser.fftSize);
        analyser.getFloatTimeDomainData(d);
        let sum = 0;
        for (const x of d) {
          sum += x * x;
          r.peak = Math.max(r.peak, Math.abs(x));
        }
        r.rms = +Math.sqrt(sum / d.length).toFixed(4);
        r.peak = +r.peak.toFixed(4);
      }
      return r;
    },
  };
  root.JadeAudio = api;
  if (typeof module !== "undefined") module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
