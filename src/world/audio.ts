import * as THREE from 'three';

export class AudioSystem {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private outdoorFilter: BiquadFilterNode | null = null;
  private windGain: GainNode | null = null;
  private waterGain: GainNode | null = null;
  private musicTimer = 0;
  private chimeTimer = 0;
  private started = false;
  public muted = false;
  public volume = 0.7;

  // Traditional Chinese D-pentatonic frequencies (D3, E3, F#3, A3, B3, D4, E4, F#4, A4, B4, D5)
  private readonly pentatonic = [
    146.83, 164.81, 185.0, 220.0, 246.94, 293.66, 329.63, 369.99, 440.0, 493.88, 587.33,
  ];

  public init(): void {
    if (this.started) {
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return;
    }

    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    this.ctx = ctx;

    const master = ctx.createGain();
    master.gain.value = this.muted ? 0 : this.volume;
    master.connect(ctx.destination);
    this.masterGain = master;

    // Outdoor ambient bus passes through lowpass filter for smooth indoor muffling
    const outdoorFilter = ctx.createBiquadFilter();
    outdoorFilter.type = 'lowpass';
    outdoorFilter.frequency.value = 18000;
    outdoorFilter.connect(master);
    this.outdoorFilter = outdoorFilter;

    // Generate 3-second seamless noise buffer for wind & river
    const sampleRate = ctx.sampleRate;
    const len = sampleRate * 3;
    const noiseBuf = ctx.createBuffer(1, len, sampleRate);
    const data = noiseBuf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.03 * white) / 1.03;
      data[i] = last * 3.2;
    }

    // Gentle winter night wind
    const windSrc = ctx.createBufferSource();
    windSrc.buffer = noiseBuf;
    windSrc.loop = true;
    const windBP = ctx.createBiquadFilter();
    windBP.type = 'bandpass';
    windBP.frequency.value = 340;
    windBP.Q.value = 1.6;
    const windGain = ctx.createGain();
    windGain.gain.value = 0.09;
    windSrc.connect(windBP);
    windBP.connect(windGain);
    windGain.connect(outdoorFilter);
    windSrc.start();
    this.windGain = windGain;

    // Canal flowing water
    const waterSrc = ctx.createBufferSource();
    waterSrc.buffer = noiseBuf;
    waterSrc.loop = true;
    const waterBP = ctx.createBiquadFilter();
    waterBP.type = 'bandpass';
    waterBP.frequency.value = 780;
    waterBP.Q.value = 0.8;
    const waterGain = ctx.createGain();
    waterGain.gain.value = 0.06;
    waterSrc.connect(waterBP);
    waterBP.connect(waterGain);
    waterGain.connect(outdoorFilter);
    waterSrc.start();
    this.waterGain = waterGain;

    this.started = true;
  }

  public setMuted(m: boolean): void {
    this.muted = m;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(m ? 0 : this.volume, this.ctx.currentTime, 0.08);
    }
  }

  public setVolume(v: number): void {
    this.volume = v;
    if (this.masterGain && this.ctx && !this.muted) {
      this.masterGain.gain.setTargetAtTime(v, this.ctx.currentTime, 0.08);
    }
  }

  /**
   * Update spatial ambience every frame based on player position & indoor/outdoor status.
   */
  public update(dt: number, playerPos: THREE.Vector3, isIndoor: boolean, time: number): void {
    if (!this.ctx || !this.started) return;
    const now = this.ctx.currentTime;

    // Indoor acoustic muffling
    if (this.outdoorFilter) {
      const targetFreq = isIndoor ? 460 : 12000;
      this.outdoorFilter.frequency.setTargetAtTime(targetFreq, now, 0.35);
    }

    // Distance to canal (canal runs gently near x = 2 + sin(z * 0.055) * 3.2)
    const canalCenterX = 2.0 + Math.sin(playerPos.z * 0.055) * 3.2;
    const distToCanal = Math.max(0, Math.abs(playerPos.x - canalCenterX) - 4.2);
    const waterFactor = THREE.MathUtils.clamp(1 - distToCanal / 28, 0.08, 1);

    if (this.waterGain) {
      const ripple = 0.88 + Math.sin(time * 0.7) * 0.12;
      this.waterGain.gain.setTargetAtTime(
        (isIndoor ? 0.035 : 0.14) * waterFactor * ripple,
        now,
        0.2
      );
    }

    if (this.windGain) {
      const gust = 0.75 + Math.sin(time * 0.31) * 0.25 + Math.sin(time * 0.83) * 0.1;
      this.windGain.gain.setTargetAtTime((isIndoor ? 0.035 : 0.095) * gust, now, 0.25);
    }

    // Serene traditional Guqin / Guzheng sparse ambient notes
    this.musicTimer -= dt;
    if (this.musicTimer <= 0) {
      this.musicTimer = 2.6 + Math.random() * 4.2;
      this.playGuqinNote();
    }

    // Occasional distant gentle wind chime when outdoors
    this.chimeTimer -= dt;
    if (this.chimeTimer <= 0) {
      this.chimeTimer = 9 + Math.random() * 14;
      if (!isIndoor) {
        this.playWindChime(0.22);
      }
    }
  }

  private playGuqinNote(): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const freq = this.pentatonic[Math.floor(Math.random() * this.pentatonic.length)];

    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const lp = this.ctx.createBiquadFilter();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    // Subtle authentic silk-string pitch slide (吟猱)
    osc.frequency.exponentialRampToValueAtTime(freq * 1.006, now + 0.18);
    osc.frequency.exponentialRampToValueAtTime(freq, now + 0.6);

    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, now);

    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1600, now);
    lp.frequency.exponentialRampToValueAtTime(360, now + 2.6);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.042, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.4);

    osc.connect(lp);
    osc2.connect(lp);
    lp.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc2.start(now);
    osc.stop(now + 3.5);
    osc2.stop(now + 3.5);
  }

  public playFootstep(material: 'stone' | 'wood'): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    if (material === 'wood') {
      // Warm hollow wooden plank thump
      osc.type = 'triangle';
      const base = 105 + Math.random() * 28;
      osc.frequency.setValueAtTime(base, now);
      osc.frequency.exponentialRampToValueAtTime(55, now + 0.09);
      filter.type = 'lowpass';
      filter.frequency.value = 520;
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    } else {
      // Crisp stone flagstone tap
      osc.type = 'sine';
      const base = 240 + Math.random() * 75;
      osc.frequency.setValueAtTime(base, now);
      osc.frequency.exponentialRampToValueAtTime(88, now + 0.06);
      filter.type = 'bandpass';
      filter.frequency.value = 680;
      gain.gain.setValueAtTime(0.07, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
    }

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  public playWoodDoor(opening: boolean): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;

    // Gentle wooden hinge creak + soft latch thud
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const bp = this.ctx.createBiquadFilter();

    osc.type = 'sawtooth';
    const startF = opening ? 145 : 195;
    const endF = opening ? 215 : 132;
    osc.frequency.setValueAtTime(startF, now);
    osc.frequency.exponentialRampToValueAtTime(endF, now + 0.34);

    bp.type = 'bandpass';
    bp.frequency.value = 390;
    bp.Q.value = 4.5;

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.065, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);

    osc.connect(bp);
    bp.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.4);
  }

  public playWoodSlide(): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.linearRampToValueAtTime(125, now + 0.22);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.065, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.26);
  }

  public playLightToggle(on: boolean): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(on ? 380 : 280, now);
    osc.frequency.exponentialRampToValueAtTime(on ? 620 : 180, now + 0.14);

    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  public playWindChime(intensity = 0.7): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const notes = [880, 987.77, 1174.66, 1318.51, 1479.98];
    const count = intensity > 0.5 ? 4 : 2;

    for (let i = 0; i < count; i++) {
      const delay = i * (0.09 + Math.random() * 0.08);
      const freq = notes[Math.floor(Math.random() * notes.length)];
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + delay);

      gain.gain.setValueAtTime(0.0001, now + delay);
      gain.gain.linearRampToValueAtTime(0.055 * intensity, now + delay + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + 1.8);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + delay);
      osc.stop(now + delay + 1.9);
    }
  }

  public playInspectItem(pickUp: boolean): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(pickUp ? 420 : 320, now);
    osc.frequency.exponentialRampToValueAtTime(pickUp ? 580 : 210, now + 0.12);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.16);
  }
}
