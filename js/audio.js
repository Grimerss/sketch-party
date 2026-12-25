// Procedural Web Audio sound effects for Sketch Party
const SketchAudio = (() => {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (muted) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, dur, type = 'triangle', vol = 0.16, slideTo = null, delay = 0) {
    const ac = ensure();
    if (!ac) return;
    const now = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + dur);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function noise(dur, vol = 0.18, bandpassFreq = 900, delay = 0) {
    const ac = ensure();
    if (!ac) return;
    const now = ac.currentTime + delay;
    const len = Math.floor(ac.sampleRate * dur);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 1.4);
    }
    const src = ac.createBufferSource();
    src.buffer = buf;

    const filter = ac.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(bandpassFreq, now);
    filter.Q.value = 1.2;

    const gain = ac.createGain();
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ac.destination);
    src.start(now);
  }

  return {
    toggleMute() {
      muted = !muted;
      if (!muted) this.click();
      return muted;
    },
    isMuted() {
      return muted;
    },
    click() {
      tone(520, 0.055, 'triangle', 0.13, 720);
    },
    diceShake() {
      noise(0.045, 0.11, 1600);
      tone(300 + Math.random() * 220, 0.04, 'square', 0.06);
    },
    diceLand() {
      tone(330, 0.1, 'triangle', 0.18, 520, 0);
      tone(660, 0.16, 'triangle', 0.18, 880, 0.06);
    },
    hop(stepIdx = 0) {
      const base = 340 + (stepIdx % 6) * 35;
      tone(base, 0.11, 'sine', 0.17, base * 1.45);
    },
    bonus() {
      [523, 659, 784, 1046].forEach((f, i) => {
        tone(f, 0.14, 'triangle', 0.16, null, i * 0.065);
      });
    },
    trap() {
      tone(440, 0.18, 'sawtooth', 0.13, 280, 0);
      tone(270, 0.28, 'sawtooth', 0.14, 130, 0.16);
    },
    surprise() {
      [392, 494, 587, 784].forEach((f, i) => {
        tone(f, 0.09, 'sine', 0.14, f * 1.1, i * 0.05);
      });
    },
    bombTick(urgency = 0) {
      const f = 620 + urgency * 480;
      tone(f, 0.045, 'square', 0.08 + urgency * 0.05, f * 0.85);
    },
    bombPass() {
      tone(280, 0.11, 'sine', 0.2, 690);
      noise(0.06, 0.12, 1200);
    },
    bump() {
      tone(190, 0.08, 'triangle', 0.16, 110);
    },
    explode() {
      noise(0.42, 0.34, 320);
      tone(140, 0.34, 'sawtooth', 0.24, 38);
    },
    erase() {
      noise(0.11, 0.13, 2100);
      tone(260, 0.09, 'sine', 0.08, 150);
    },
    countdown(isGo = false) {
      if (isGo) {
        tone(784, 0.12, 'triangle', 0.2, 1046, 0);
        tone(1046, 0.24, 'triangle', 0.22, 1175, 0.09);
      } else {
        tone(440, 0.12, 'triangle', 0.17);
      }
    },
    fanfare() {
      const notes = [
        [523, 0, 0.13],
        [659, 0.13, 0.13],
        [784, 0.26, 0.13],
        [1046, 0.4, 0.34],
        [784, 0.76, 0.12],
        [1046, 0.9, 0.45]
      ];
      notes.forEach(([f, d, dur]) => {
        tone(f, dur, 'triangle', 0.2, null, d);
        tone(f * 0.5, dur, 'sine', 0.12, null, d);
      });
    }
  };
})();
