// TURBO TIMES — Procedural Web Audio Arcade Sound Engine

window.TurboAudio = (() => {
  let ctx = null;
  let enabled = true;

  function ensureContext() {
    if (!enabled) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function setEnabled(val) {
    enabled = Boolean(val);
  }

  function isEnabled() {
    return enabled;
  }

  function playTone({ freq = 440, endFreq = null, type = "sine", duration = 0.15, gain = 0.16, delay = 0 }) {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(gain, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playNoiseBurst(duration = 0.18, gain = 0.09, delay = 0) {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime + delay;
    const bufferSize = Math.floor(c.sampleRate * duration);
    const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }

    const noise = c.createBufferSource();
    noise.buffer = buffer;

    const filter = c.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(900, now);
    filter.frequency.exponentialRampToValueAtTime(2400, now + duration);

    const g = c.createGain();
    g.gain.setValueAtTime(gain, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(g);
    g.connect(c.destination);
    noise.start(now);
  }

  function click() {
    playTone({ freq: 520, endFreq: 680, type: "triangle", duration: 0.06, gain: 0.08 });
  }

  function countdownBeep(isGo = false) {
    if (isGo) {
      playTone({ freq: 880, endFreq: 1175, type: "square", duration: 0.28, gain: 0.13 });
      playTone({ freq: 440, endFreq: 587, type: "sawtooth", duration: 0.28, gain: 0.08 });
      playNoiseBurst(0.24, 0.09, 0.02);
    } else {
      playTone({ freq: 440, type: "square", duration: 0.14, gain: 0.1 });
    }
  }

  function turboBoost(streak = 1) {
    // Pitch climbs happily with streak
    const base = 460 + Math.min(streak, 10) * 35;
    playTone({ freq: base, endFreq: base * 1.45, type: "triangle", duration: 0.14, gain: 0.15 });
    playTone({ freq: base * 1.25, endFreq: base * 1.85, type: "sine", duration: 0.16, gain: 0.12, delay: 0.05 });
    // Turbo jet whoosh
    playNoiseBurst(0.2, 0.08, 0.02);

    // Extra sparkle arpeggio on streak milestones!
    if (streak === 3 || streak === 5 || streak === 8 || streak === 12) {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => {
        playTone({ freq: n, type: "triangle", duration: 0.14, gain: 0.13, delay: 0.08 + idx * 0.055 });
      });
    }
  }

  function wrongBump() {
    // Gentle cartoonish low wobble — never harsh or scary
    playTone({ freq: 240, endFreq: 150, type: "triangle", duration: 0.2, gain: 0.14 });
    playTone({ freq: 185, endFreq: 120, type: "sine", duration: 0.22, gain: 0.1, delay: 0.06 });
  }

  function unlockFanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, i) => {
      playTone({ freq: n, type: "triangle", duration: 0.18, gain: 0.14, delay: i * 0.06 });
    });
  }

  function finishFanfare(position = 1) {
    const chord = position === 1
      ? [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5]
      : [440, 554.37, 659.25, 880];
    chord.forEach((n, i) => {
      playTone({
        freq: n,
        type: i === chord.length - 1 ? "square" : "triangle",
        duration: i === chord.length - 1 ? 0.42 : 0.16,
        gain: i === chord.length - 1 ? 0.11 : 0.14,
        delay: i * 0.09
      });
    });
  }

  function unlock() {
    ensureContext();
  }

  // Unlock Web Audio cleanly on first touch for iOS Safari / Android Chrome
  if (typeof window !== "undefined") {
    const onFirstGesture = () => {
      unlock();
      window.removeEventListener("touchstart", onFirstGesture);
      window.removeEventListener("pointerdown", onFirstGesture);
    };
    window.addEventListener("touchstart", onFirstGesture, { passive: true });
    window.addEventListener("pointerdown", onFirstGesture, { passive: true });
  }

  return {
    setEnabled,
    isEnabled,
    unlock,
    click,
    countdownBeep,
    turboBoost,
    wrongBump,
    unlockFanfare,
    finishFanfare
  };
})();
