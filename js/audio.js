/**
 * Raf — Çevrimdışı Web Audio API Fon Müziği & Ortam Sesi Motoru
 * Harici ses dosyası veya internet bağlantısı gerektirmeden 6 farklı
 * okuma atmosferini gerçek zamanlı sentezler ve uyku zamanlayıcısı sunar.
 */

export const SOUND_PRESETS = [
  {
    id: 'rain',
    name: 'Yağmurlu Akşam',
    subtitle: 'Pencereye vuran ılık yağmur ve uzak gök gürültüsü',
    mood: 'Odaklanma',
    accent: '#4A7C89',
    icon: 'rain'
  },
  {
    id: 'lofi',
    name: 'Lo-Fi Piyano',
    subtitle: 'Yumuşak akorlar ve sıcak plak dokusu',
    mood: 'Gece Okuması',
    accent: '#B07D4F',
    icon: 'piano'
  },
  {
    id: 'fire',
    name: 'Şömine Başında',
    subtitle: 'Sıcak odun çıtırtıları ve derin ocak uğultusu',
    mood: 'Huzurlu',
    accent: '#B84A2E',
    icon: 'fire'
  },
  {
    id: 'ocean',
    name: 'Deniz Kıyısı',
    subtitle: 'Kıyıya usulca vuran dingin gece dalgaları',
    mood: 'Rahatlama',
    accent: '#2F627A',
    icon: 'ocean'
  },
  {
    id: 'library',
    name: 'Kütüphane Sessizliği',
    subtitle: 'Kadifemsi sıcak kahverengi gürültü ve oda dinginliği',
    mood: 'Derin Odak',
    accent: '#6F5843',
    icon: 'library'
  },
  {
    id: 'forest',
    name: 'Gece Ormanı',
    subtitle: 'Çam esintisi ve hafif gece tınıları',
    mood: 'Dinginlik',
    accent: '#3F6A4E',
    icon: 'forest'
  }
];

class AmbientAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.activeNodes = [];
    this.activeTimers = [];
    this.isPlaying = false;
    this.currentPreset = 'rain';
    this.volume = 0.45;
    this.sleepTimerEnd = null;
    this.sleepMinutes = 0;
    this.sleepTickInterval = null;
    this.listeners = new Set();
  }

  subscribe(fn) {
    this.listeners.add(fn);
    fn(this.getState());
    return () => this.listeners.delete(fn);
  }

  emit() {
    const state = this.getState();
    for (const fn of this.listeners) {
      try { fn(state); } catch (_) {}
    }
  }

  getState() {
    const remainingMs = this.sleepTimerEnd ? Math.max(0, this.sleepTimerEnd - Date.now()) : 0;
    return {
      isPlaying: this.isPlaying,
      presetId: this.currentPreset,
      preset: SOUND_PRESETS.find((p) => p.id === this.currentPreset) || SOUND_PRESETS[0],
      volume: this.volume,
      sleepMinutes: this.sleepMinutes,
      sleepRemainingSec: Math.ceil(remainingMs / 1000)
    };
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  createNoiseBuffer(type = 'pink', seconds = 4) {
    const sr = this.ctx.sampleRate;
    const length = sr * seconds;
    const buffer = this.ctx.createBuffer(2, length, sr);

    for (let ch = 0; ch < 2; ch++) {
      const output = buffer.getChannelData(ch);
      if (type === 'white') {
        for (let i = 0; i < length; i++) {
          output[i] = Math.random() * 2 - 1;
        }
      } else if (type === 'pink') {
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
        for (let i = 0; i < length; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.99886 * b0 + white * 0.0555179;
          b1 = 0.99332 * b1 + white * 0.0750759;
          b2 = 0.96900 * b2 + white * 0.1538520;
          b3 = 0.86650 * b3 + white * 0.3104856;
          b4 = 0.55000 * b4 + white * 0.5329522;
          b5 = -0.7616 * b5 - white * 0.0168980;
          output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.05;
          b6 = white * 0.115926;
        }
      } else {
        // Brown noise
        let lastOut = 0;
        for (let i = 0; i < length; i++) {
          const white = Math.random() * 2 - 1;
          output[i] = (lastOut + 0.02 * white) / 1.02;
          lastOut = output[i];
          output[i] *= 2.4;
        }
      }
    }
    return buffer;
  }

  trackNode(node) {
    this.activeNodes.push(node);
    return node;
  }

  trackTimer(id) {
    this.activeTimers.push(id);
    return id;
  }

  teardownScene() {
    for (const id of this.activeTimers) {
      clearInterval(id);
      clearTimeout(id);
    }
    this.activeTimers = [];

    for (const node of this.activeNodes) {
      try {
        if (typeof node.stop === 'function') node.stop();
      } catch (_) {}
      try {
        node.disconnect();
      } catch (_) {}
    }
    this.activeNodes = [];
  }

  buildScene(presetId) {
    this.teardownScene();
    const ctx = this.ctx;
    const out = this.masterGain;

    if (presetId === 'rain') {
      // Layer 1: Warm steady rain (pink noise -> bandpass)
      const rainSrc = this.trackNode(ctx.createBufferSource());
      rainSrc.buffer = this.createNoiseBuffer('pink', 5);
      rainSrc.loop = true;

      const rainFilter = this.trackNode(ctx.createBiquadFilter());
      rainFilter.type = 'bandpass';
      rainFilter.frequency.value = 950;
      rainFilter.Q.value = 0.55;

      const rainGain = this.trackNode(ctx.createGain());
      rainGain.gain.value = 0.85;

      rainSrc.connect(rainFilter);
      rainFilter.connect(rainGain);
      rainGain.connect(out);
      rainSrc.start();

      // Layer 2: Soft low window resonance / distant rumble (brown noise)
      const lowSrc = this.trackNode(ctx.createBufferSource());
      lowSrc.buffer = this.createNoiseBuffer('brown', 6);
      lowSrc.loop = true;

      const lowFilter = this.trackNode(ctx.createBiquadFilter());
      lowFilter.type = 'lowpass';
      lowFilter.frequency.value = 210;

      const lowGain = this.trackNode(ctx.createGain());
      lowGain.gain.value = 0.38;

      const lfo = this.trackNode(ctx.createOscillator());
      lfo.frequency.value = 0.09;
      const lfoGain = this.trackNode(ctx.createGain());
      lfoGain.gain.value = 0.12;
      lfo.connect(lfoGain);
      lfoGain.connect(lowGain.gain);
      lfo.start();

      lowSrc.connect(lowFilter);
      lowFilter.connect(lowGain);
      lowGain.connect(out);
      lowSrc.start();
    } else if (presetId === 'fire') {
      // Warm hearth low rumble
      const baseSrc = this.trackNode(ctx.createBufferSource());
      baseSrc.buffer = this.createNoiseBuffer('brown', 5);
      baseSrc.loop = true;

      const lp = this.trackNode(ctx.createBiquadFilter());
      lp.type = 'lowpass';
      lp.frequency.value = 180;

      const baseGain = this.trackNode(ctx.createGain());
      baseGain.gain.value = 0.65;

      baseSrc.connect(lp);
      lp.connect(baseGain);
      baseGain.connect(out);
      baseSrc.start();

      // Gentle crackle sparks
      const crackleBuf = this.createNoiseBuffer('white', 1);
      const triggerCrackle = () => {
        if (!this.isPlaying || this.currentPreset !== 'fire') return;
        const now = ctx.currentTime;
        const src = ctx.createBufferSource();
        src.buffer = crackleBuf;

        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 1400 + Math.random() * 2400;
        bp.Q.value = 4 + Math.random() * 5;

        const env = ctx.createGain();
        const peak = 0.08 + Math.random() * 0.22;
        env.gain.setValueAtTime(0.0001, now);
        env.gain.exponentialRampToValueAtTime(peak, now + 0.004);
        env.gain.exponentialRampToValueAtTime(0.0001, now + 0.03 + Math.random() * 0.04);

        src.connect(bp);
        bp.connect(env);
        env.connect(out);
        src.start(now);
        src.stop(now + 0.09);

        const nextDelay = 90 + Math.random() * 480;
        this.trackTimer(setTimeout(triggerCrackle, nextDelay));
      };
      this.trackTimer(setTimeout(triggerCrackle, 180));
    } else if (presetId === 'ocean') {
      const waveSrc = this.trackNode(ctx.createBufferSource());
      waveSrc.buffer = this.createNoiseBuffer('pink', 6);
      waveSrc.loop = true;

      const filter = this.trackNode(ctx.createBiquadFilter());
      filter.type = 'lowpass';
      filter.frequency.value = 420;
      filter.Q.value = 0.7;

      const waveGain = this.trackNode(ctx.createGain());
      waveGain.gain.value = 0.45;

      // Breathing wave rhythm (~9 seconds per wave)
      const lfo = this.trackNode(ctx.createOscillator());
      lfo.type = 'sine';
      lfo.frequency.value = 0.11;

      const lfoAmp = this.trackNode(ctx.createGain());
      lfoAmp.gain.value = 0.32;

      const lfoFreq = this.trackNode(ctx.createGain());
      lfoFreq.gain.value = 280;

      lfo.connect(lfoAmp);
      lfoAmp.connect(waveGain.gain);
      lfo.connect(lfoFreq);
      lfoFreq.connect(filter.frequency);
      lfo.start();

      waveSrc.connect(filter);
      filter.connect(waveGain);
      waveGain.connect(out);
      waveSrc.start();
    } else if (presetId === 'library') {
      // Soft velvety warm room tone (brown + subtle pink)
      const brownSrc = this.trackNode(ctx.createBufferSource());
      brownSrc.buffer = this.createNoiseBuffer('brown', 6);
      brownSrc.loop = true;

      const lp = this.trackNode(ctx.createBiquadFilter());
      lp.type = 'lowpass';
      lp.frequency.value = 320;

      const g = this.trackNode(ctx.createGain());
      g.gain.value = 0.52;

      brownSrc.connect(lp);
      lp.connect(g);
      g.connect(out);
      brownSrc.start();
    } else if (presetId === 'forest') {
      // Soft filtered pine wind
      const windSrc = this.trackNode(ctx.createBufferSource());
      windSrc.buffer = this.createNoiseBuffer('pink', 6);
      windSrc.loop = true;

      const bp = this.trackNode(ctx.createBiquadFilter());
      bp.type = 'bandpass';
      bp.frequency.value = 520;
      bp.Q.value = 1.4;

      const windGain = this.trackNode(ctx.createGain());
      windGain.gain.value = 0.36;

      const lfo = this.trackNode(ctx.createOscillator());
      lfo.frequency.value = 0.08;
      const lfoG = this.trackNode(ctx.createGain());
      lfoG.gain.value = 180;
      lfo.connect(lfoG);
      lfoG.connect(bp.frequency);
      lfo.start();

      windSrc.connect(bp);
      bp.connect(windGain);
      windGain.connect(out);
      windSrc.start();

      // Occasional soft nocturnal bell/harmonic tone
      const notes = [392.0, 440.0, 523.25, 587.33, 659.25];
      const chime = () => {
        if (!this.isPlaying || this.currentPreset !== 'forest') return;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = notes[Math.floor(Math.random() * notes.length)];

        const env = ctx.createGain();
        env.gain.setValueAtTime(0.0001, now);
        env.gain.linearRampToValueAtTime(0.04, now + 0.6);
        env.gain.exponentialRampToValueAtTime(0.0001, now + 4.2);

        osc.connect(env);
        env.connect(out);
        osc.start(now);
        osc.stop(now + 4.5);
        this.trackTimer(setTimeout(chime, 3600 + Math.random() * 4500));
      };
      this.trackTimer(setTimeout(chime, 900));
    } else if (presetId === 'lofi') {
      // Subtle warm vinyl bed
      const vinyl = this.trackNode(ctx.createBufferSource());
      vinyl.buffer = this.createNoiseBuffer('pink', 4);
      vinyl.loop = true;

      const vinylFilter = this.trackNode(ctx.createBiquadFilter());
      vinylFilter.type = 'bandpass';
      vinylFilter.frequency.value = 1800;
      vinylFilter.Q.value = 0.8;

      const vinylGain = this.trackNode(ctx.createGain());
      vinylGain.gain.value = 0.08;

      vinyl.connect(vinylFilter);
      vinylFilter.connect(vinylGain);
      vinylGain.connect(out);
      vinyl.start();

      // Warm Rhodes-like chord progressions (Fmaj7 -> Em7 -> Dm9 -> Cmaj7)
      const chords = [
        [174.61, 220.0, 261.63, 329.63],
        [164.81, 196.0, 246.94, 293.66],
        [146.83, 174.61, 220.0, 329.63],
        [130.81, 196.0, 246.94, 329.63]
      ];
      let step = 0;

      const playChord = () => {
        if (!this.isPlaying || this.currentPreset !== 'lofi') return;
        const now = ctx.currentTime;
        const freqs = chords[step % chords.length];
        step += 1;

        const chordFilter = ctx.createBiquadFilter();
        chordFilter.type = 'lowpass';
        chordFilter.frequency.value = 820;
        chordFilter.connect(out);

        freqs.forEach((f, idx) => {
          const osc = ctx.createOscillator();
          osc.type = idx === 0 ? 'sine' : 'triangle';
          // Gentle warm detune
          osc.frequency.value = f * (1 + (Math.random() - 0.5) * 0.003);

          const env = ctx.createGain();
          const startAt = now + idx * 0.07;
          env.gain.setValueAtTime(0.0001, startAt);
          env.gain.linearRampToValueAtTime(idx === 0 ? 0.14 : 0.075, startAt + 0.35);
          env.gain.exponentialRampToValueAtTime(0.0001, startAt + 4.4);

          osc.connect(env);
          env.connect(chordFilter);
          osc.start(startAt);
          osc.stop(startAt + 4.6);
        });

        this.trackTimer(setTimeout(playChord, 4300));
      };
      playChord();
    }
  }

  play(presetId = this.currentPreset) {
    this.ensureContext();
    this.currentPreset = presetId;
    this.isPlaying = true;
    this.buildScene(presetId);

    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
    this.masterGain.gain.linearRampToValueAtTime(this.volume, now + 0.7);
    this.emit();
  }

  pause() {
    if (!this.isPlaying) return;
    this.isPlaying = false;
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.45);
      setTimeout(() => {
        if (!this.isPlaying) this.teardownScene();
      }, 480);
    } else {
      this.teardownScene();
    }
    this.emit();
  }

  toggle() {
    if (this.isPlaying) {
      this.pause();
    } else {
      this.play(this.currentPreset);
    }
  }

  selectPreset(presetId, autoPlay = true) {
    this.currentPreset = presetId;
    if (this.isPlaying || autoPlay) {
      this.play(presetId);
    } else {
      this.emit();
    }
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, Number(val)));
    if (this.ctx && this.masterGain && this.isPlaying) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.linearRampToValueAtTime(this.volume, now + 0.12);
    }
    this.emit();
  }

  setSleepTimer(minutes) {
    if (this.sleepTickInterval) {
      clearInterval(this.sleepTickInterval);
      this.sleepTickInterval = null;
    }
    this.sleepMinutes = Number(minutes) || 0;
    if (this.sleepMinutes <= 0) {
      this.sleepTimerEnd = null;
      this.emit();
      return;
    }

    this.sleepTimerEnd = Date.now() + this.sleepMinutes * 60 * 1000;
    this.sleepTickInterval = setInterval(() => {
      const remaining = this.sleepTimerEnd - Date.now();
      if (remaining <= 0) {
        clearInterval(this.sleepTickInterval);
        this.sleepTickInterval = null;
        this.sleepTimerEnd = null;
        this.sleepMinutes = 0;
        this.pause();
      } else {
        this.emit();
      }
    }, 1000);
    this.emit();
  }
}

export const audioEngine = new AmbientAudioEngine();
