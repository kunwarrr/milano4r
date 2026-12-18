/* audio.js - Web Audio API synthesis for game sound effects and the eurodance loop (M4R.AUDIO). */
(function () {
  "use strict";
  const M4R = (globalThis.M4R = globalThis.M4R || {});
  const C = M4R.CONFIG;

  const state = {
    ctx: null,
    master: null,
    compressor: null,
    musicBus: null,
    sfxBus: null,
    muted: false,
    musicVolume: C.AUDIO.DEFAULT_MUSIC_VOLUME,
    sfxVolume: C.AUDIO.DEFAULT_SFX_VOLUME,
    musicTimer: null,
    musicOn: false,
    nextStepTime: 0,
    stepIndex: 0,
    noiseBuffer: null,
    listenersBound: false
  };

  /* Note frequencies for a simple Am-F-C-G progression in fourth octave. */
  const BASS_LINE = [110, 110, 87.31, 87.31, 130.81, 130.81, 98, 98];
  const ARP_LINE = [440, 523.25, 659.25, 523.25, 349.23, 440, 523.25, 440, 523.25, 659.25, 783.99, 659.25, 392, 493.88, 587.33, 493.88];

  function audioSupported() {
    return typeof globalThis.AudioContext === "function" || typeof globalThis.webkitAudioContext === "function";
  }

  /* Creates the audio graph on the first user gesture: buses -> master gain -> compressor -> output. */
  function unlock() {
    if (state.ctx) {
      if (state.ctx.state === "suspended" && state.ctx.resume) {
        state.ctx.resume();
      }
      return state.ctx;
    }
    if (!audioSupported()) {
      return null;
    }
    const Ctor = globalThis.AudioContext || globalThis.webkitAudioContext;
    try {
      state.ctx = new Ctor();
    } catch (error) {
      return null;
    }
    const ctx = state.ctx;
    state.compressor = ctx.createDynamicsCompressor();
    state.compressor.threshold.value = C.AUDIO.COMPRESSOR_THRESHOLD;
    state.compressor.ratio.value = C.AUDIO.COMPRESSOR_RATIO;
    state.master = ctx.createGain();
    state.master.gain.value = state.muted ? 0 : C.AUDIO.MASTER_GAIN;
    state.musicBus = ctx.createGain();
    state.musicBus.gain.value = state.musicVolume * C.AUDIO.MUSIC_GAIN;
    state.sfxBus = ctx.createGain();
    state.sfxBus.gain.value = state.sfxVolume * C.AUDIO.SFX_GAIN;
    state.musicBus.connect(state.master);
    state.sfxBus.connect(state.master);
    state.master.connect(state.compressor);
    state.compressor.connect(ctx.destination);
    state.noiseBuffer = makeNoiseBuffer(ctx);
    return state.ctx;
  }

  function makeNoiseBuffer(ctx) {
    const length = Math.floor(ctx.sampleRate * 0.3);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let seed = 22222;
    for (let i = 0; i < length; i++) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      data[i] = (seed / 4294967296) * 2 - 1;
    }
    return buffer;
  }

  function tone(freq, start, duration, type, gainValue, bus) {
    const ctx = state.ctx;
    if (!ctx || !bus) {
      return;
    }
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(gainValue, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain);
    gain.connect(bus);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  function noise(start, duration, gainValue, filterFreq, bus) {
    const ctx = state.ctx;
    if (!ctx || !bus || !state.noiseBuffer) {
      return;
    }
    const source = ctx.createBufferSource();
    source.buffer = state.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.setValueAtTime(filterFreq, start);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(gainValue, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(bus);
    source.start(start);
    source.stop(start + duration + 0.02);
  }

  /* Plays one named sound effect on the SFX bus. */
  function play(name) {
    const ctx = unlock();
    if (!ctx || state.muted || !state.sfxBus) {
      return;
    }
    const now = ctx.currentTime + 0.01;
    if (name === "click") {
      tone(880, now, 0.06, "square", 0.12, state.sfxBus);
    } else if (name === "success") {
      tone(523.25, now, 0.12, "triangle", 0.2, state.sfxBus);
      tone(659.25, now + 0.09, 0.12, "triangle", 0.2, state.sfxBus);
      tone(783.99, now + 0.18, 0.2, "triangle", 0.22, state.sfxBus);
    } else if (name === "failure") {
      tone(220, now, 0.2, "sawtooth", 0.18, state.sfxBus);
      tone(155.56, now + 0.14, 0.3, "sawtooth", 0.18, state.sfxBus);
    } else if (name === "event") {
      tone(659.25, now, 0.1, "square", 0.16, state.sfxBus);
      tone(987.77, now + 0.12, 0.16, "square", 0.14, state.sfxBus);
    } else if (name === "donation") {
      tone(1318.51, now, 0.1, "sine", 0.22, state.sfxBus);
      tone(1760, now + 0.08, 0.16, "sine", 0.2, state.sfxBus);
      noise(now, 0.12, 0.08, 5000, state.sfxBus);
    }
  }

  /* Schedules one step of the eurodance loop on the audio clock. */
  function scheduleStep(step, when) {
    const ctx = state.ctx;
    const bus = state.musicBus;
    if (!ctx || !bus) {
      return;
    }
    const beat = 60 / C.AUDIO.TEMPO_BPM / (C.AUDIO.STEPS_PER_BEAT / 4);
    const barStep = step % 16;
    if (barStep % 4 === 0) {
      tone(55, when, 0.18, "sine", 0.5, bus);
      noise(when, 0.05, 0.16, 2000, bus);
    }
    if (barStep % 4 === 2) {
      noise(when, 0.04, 0.09, 6500, bus);
    }
    if (barStep % 2 === 0) {
      const bar = Math.floor(step / 16) % 2;
      const bass = BASS_LINE[(bar * 4 + Math.floor(barStep / 4)) % BASS_LINE.length];
      tone(bass, when, beat * 1.8, "sawtooth", 0.2, bus);
    }
    const arp = ARP_LINE[step % ARP_LINE.length];
    tone(arp, when, beat * 0.9, "square", 0.07, bus);
    state.nextStepTime += beat;
  }

  /* Lookahead scheduler: a 25 ms timer schedules every step that falls inside the next 100 ms. */
  function tick() {
    const ctx = state.ctx;
    if (!ctx || !state.musicOn) {
      return;
    }
    const lookahead = C.AUDIO.LOOKAHEAD_MS / 1000;
    if (state.nextStepTime < ctx.currentTime) {
      state.nextStepTime = ctx.currentTime + 0.05;
    }
    while (state.nextStepTime < ctx.currentTime + lookahead) {
      scheduleStep(state.stepIndex, state.nextStepTime);
      state.stepIndex += 1;
      if (state.nextStepTime < ctx.currentTime) {
        state.nextStepTime = ctx.currentTime + 0.02;
      }
    }
  }

  function startMusic() {
    const ctx = unlock();
    if (!ctx || state.musicOn) {
      return;
    }
    state.musicOn = true;
    state.nextStepTime = ctx.currentTime + 0.08;
    tick();
    state.musicTimer = globalThis.setTimeout(function loop() {
      tick();
      if (state.musicOn) {
        state.musicTimer = globalThis.setTimeout(loop, C.AUDIO.SCHEDULER_INTERVAL_MS);
      }
    }, C.AUDIO.SCHEDULER_INTERVAL_MS);
  }

  function stopMusic() {
    state.musicOn = false;
    if (state.musicTimer !== null) {
      globalThis.clearTimeout(state.musicTimer);
      state.musicTimer = null;
    }
  }

  function applyGains() {
    if (!state.ctx) {
      return;
    }
    state.master.gain.value = state.muted ? 0 : C.AUDIO.MASTER_GAIN;
    state.musicBus.gain.value = state.musicVolume * C.AUDIO.MUSIC_GAIN;
    state.sfxBus.gain.value = state.sfxVolume * C.AUDIO.SFX_GAIN;
  }

  function setMuted(value) {
    state.muted = Boolean(value);
    applyGains();
  }

  function setMusicVolume(value) {
    state.musicVolume = Math.min(1, Math.max(0, Number(value) || 0));
    applyGains();
  }

  function setSfxVolume(value) {
    state.sfxVolume = Math.min(1, Math.max(0, Number(value) || 0));
    applyGains();
  }

  /* Binds one-shot gesture listeners so the audio context starts only after a real user action. */
  function bindGesture() {
    if (state.listenersBound || typeof globalThis.document === "undefined") {
      return;
    }
    state.listenersBound = true;
    const doc = globalThis.document;
    const onGesture = function () {
      unlock();
      if (state.musicOn === false && state.musicTimer === null && state.autoMusic) {
        startMusic();
      }
    };
    doc.addEventListener("pointerdown", onGesture, { once: false, passive: true });
    doc.addEventListener("keydown", onGesture, { once: false });
  }

  /* Called at boot: binds gestures, starts music after the first gesture unless muted. */
  function init(settings) {
    state.muted = Boolean(settings && settings.muted);
    if (settings && typeof settings.musicVolume === "number") {
      state.musicVolume = settings.musicVolume;
    }
    if (settings && typeof settings.sfxVolume === "number") {
      state.sfxVolume = settings.sfxVolume;
    }
    state.autoMusic = true;
    bindGesture();
  }

  M4R.AUDIO = {
    init: init,
    unlock: unlock,
    play: play,
    startMusic: startMusic,
    stopMusic: stopMusic,
    setMuted: setMuted,
    setMusicVolume: setMusicVolume,
    setSfxVolume: setSfxVolume,
    isMusicOn: function () { return state.musicOn; }
  };
})();
