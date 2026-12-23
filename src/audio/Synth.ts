interface Hit {
  at?: number;
  gain: number;
  length: number;
}

/** Small set of instruments built from oscillators and noise, so no sound files are needed. */
export class Synth {
  private context = new AudioContext();
  private output = this.context.createDynamicsCompressor();
  private volume = this.context.createGain();
  private hall = this.context.createConvolver();
  private noise = this.createNoise();

  constructor() {
    this.hall.buffer = this.createEcho();
    const hallLevel = this.context.createGain();
    hallLevel.gain.value = 0.35;
    this.hall.connect(hallLevel).connect(this.output);
    this.output.connect(this.volume).connect(this.context.destination);
  }

  get now() {
    return this.context.currentTime;
  }

  wake() {
    if (this.context.state !== 'running') void this.context.resume();
  }

  setMuted(muted: boolean) {
    this.volume.gain.setTargetAtTime(muted ? 0 : 0.9, this.now, 0.02);
  }

  /** A struck bell: inharmonic partials that ring out at different speeds. */
  bell(frequency: number, { at = 0, gain, length }: Hit) {
    const partials = [
      [1, 1],
      [2.01, 0.5],
      [3.02, 0.28],
      [4.7, 0.14],
    ];
    for (const [ratio, level] of partials) {
      this.tone(frequency * ratio, 'sine', {
        at,
        gain: gain * level,
        length: length / Math.sqrt(ratio),
      });
    }
  }

  tone(frequency: number, type: OscillatorType, { at = 0, gain, length }: Hit, slideTo?: number) {
    const start = this.now + at;
    const oscillator = this.context.createOscillator();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    if (slideTo) oscillator.frequency.exponentialRampToValueAtTime(slideTo, start + length);
    oscillator.connect(this.envelope(start, gain, length));
    oscillator.start(start);
    oscillator.stop(start + length + 0.05);
  }

  /** Filtered noise for clicks, cymbals, drums and wind. */
  hiss(
    filter: BiquadFilterType,
    frequency: number,
    { at = 0, gain, length }: Hit,
    slideTo?: number,
  ) {
    const start = this.now + at;
    const source = this.context.createBufferSource();
    source.buffer = this.noise;
    source.loop = true;
    const shape = this.context.createBiquadFilter();
    shape.type = filter;
    shape.frequency.setValueAtTime(frequency, start);
    if (slideTo) shape.frequency.exponentialRampToValueAtTime(slideTo, start + length);
    source.connect(shape).connect(this.envelope(start, gain, length));
    source.start(start, Math.random());
    source.stop(start + length + 0.05);
  }

  private envelope(start: number, gain: number, length: number) {
    const level = this.context.createGain();
    level.gain.setValueAtTime(0.0001, start);
    level.gain.exponentialRampToValueAtTime(gain, start + 0.004);
    level.gain.exponentialRampToValueAtTime(0.0001, start + length);
    level.connect(this.output);
    level.connect(this.hall);
    return level;
  }

  private createNoise() {
    const buffer = this.context.createBuffer(
      1,
      this.context.sampleRate * 2,
      this.context.sampleRate,
    );
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    return buffer;
  }

  private createEcho() {
    const { sampleRate } = this.context;
    const buffer = this.context.createBuffer(2, sampleRate * 1.8, sampleRate);
    for (const channel of [0, 1]) {
      const samples = buffer.getChannelData(channel);
      for (let i = 0; i < samples.length; i++) {
        samples[i] = (Math.random() * 2 - 1) * (1 - i / samples.length) ** 3;
      }
    }
    return buffer;
  }
}
