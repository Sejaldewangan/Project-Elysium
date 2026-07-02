/**
 * Elysium's soundscape — synthesized entirely with the Web Audio API.
 * No audio files: the ambient pad, wind, blips and whooshes are all
 * oscillators and filtered noise, so the experience ships silent-fast
 * and cannot 404.
 *
 * Lifecycle: init() must be called from a user gesture (autoplay policy).
 * The engine idles until then; every public method is safe to call early.
 */

/** Root notes per district — a slow modal drift as you travel. */
const DISTRICT_ROOTS_HZ = [55.0, 61.74, 49.0, 58.27, 65.41, 73.42]; // A1 B1 G1 A#1 C2 D2

class AudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private padOscillators: OscillatorNode[] = [];
  private padFilter: BiquadFilterNode | null = null;
  private padGain: GainNode | null = null;
  private windGain: GainNode | null = null;
  private muted = true;
  private targetLevel = 0.5;

  get initialized(): boolean {
    return this.ctx !== null;
  }

  /** Create the graph. Call from a pointer/key event handler. */
  init(): void {
    if (this.ctx || typeof window === "undefined") return;
    const Ctx =
      window.AudioContext ??
      (window as Window & { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctx) return;

    const ctx = new Ctx();
    this.ctx = ctx;

    this.master = ctx.createGain();
    this.master.gain.value = 0;
    this.master.connect(ctx.destination);

    this.buildAmbientPad(ctx);
    this.buildWind(ctx);
    this.applyMute();
  }

  private buildAmbientPad(ctx: AudioContext): void {
    if (!this.master) return;
    this.padGain = ctx.createGain();
    this.padGain.gain.value = 0.05;

    this.padFilter = ctx.createBiquadFilter();
    this.padFilter.type = "lowpass";
    this.padFilter.frequency.value = 320;
    this.padFilter.Q.value = 0.8;

    // Slow filter breathing
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.06;
    const lfoDepth = ctx.createGain();
    lfoDepth.gain.value = 120;
    lfo.connect(lfoDepth);
    lfoDepth.connect(this.padFilter.frequency);
    lfo.start();

    // Detuned stack: root + fifth + octave shimmer
    const detunes = [0, -6, 6];
    const ratios = [1, 1.5, 2];
    for (let i = 0; i < 3; i++) {
      const osc = ctx.createOscillator();
      osc.type = i === 2 ? "triangle" : "sawtooth";
      osc.frequency.value = DISTRICT_ROOTS_HZ[0] * ratios[i];
      osc.detune.value = detunes[i];
      const oscGain = ctx.createGain();
      oscGain.gain.value = i === 2 ? 0.15 : 0.4;
      osc.connect(oscGain);
      oscGain.connect(this.padFilter);
      osc.start();
      this.padOscillators.push(osc);
    }

    this.padFilter.connect(this.padGain);
    this.padGain.connect(this.master);
  }

  private buildWind(ctx: AudioContext): void {
    if (!this.master) return;
    // 4 seconds of looped white noise
    const length = ctx.sampleRate * 4;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = "bandpass";
    bandpass.frequency.value = 480;
    bandpass.Q.value = 0.45;

    // Gusting
    const gustLfo = ctx.createOscillator();
    gustLfo.frequency.value = 0.11;
    const gustDepth = ctx.createGain();
    gustDepth.gain.value = 0.012;
    this.windGain = ctx.createGain();
    this.windGain.gain.value = 0.028;
    gustLfo.connect(gustDepth);
    gustDepth.connect(this.windGain.gain);
    gustLfo.start();

    source.connect(bandpass);
    bandpass.connect(this.windGain);
    this.windGain.connect(this.master);
    source.start();
  }

  /** Retune the pad to the district's root — a slow 2s glide. */
  setDistrict(index: number): void {
    if (!this.ctx || this.padOscillators.length === 0) return;
    const root = DISTRICT_ROOTS_HZ[index % DISTRICT_ROOTS_HZ.length];
    const ratios = [1, 1.5, 2];
    const now = this.ctx.currentTime;
    this.padOscillators.forEach((osc, i) => {
      osc.frequency.cancelScheduledValues(now);
      osc.frequency.setTargetAtTime(root * ratios[i], now, 1.2);
    });
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    this.applyMute();
  }

  private applyMute(): void {
    if (!this.ctx || !this.master) return;
    if (this.ctx.state === "suspended") void this.ctx.resume();
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setTargetAtTime(
      this.muted ? 0 : this.targetLevel,
      now,
      0.6,
    );
  }

  /** Soft high blip — hover. */
  hover(): void {
    this.blip(1180, 0.05, 0.045, "sine");
  }

  /** Firmer two-tone tick — click / select. */
  click(): void {
    this.blip(720, 0.06, 0.06, "triangle");
    window.setTimeout(() => this.blip(980, 0.05, 0.05, "triangle"), 55);
  }

  private blip(
    freq: number,
    peak: number,
    duration: number,
    type: OscillatorType,
  ): void {
    if (!this.ctx || !this.master || this.muted) return;
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.value = freq;
    const gain = ctx.createGain();
    const now = ctx.currentTime;
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration + 0.08);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    osc.stop(now + duration + 0.12);
  }

  /** Filtered-noise sweep — camera flight into / out of a tower. */
  whoosh(): void {
    if (!this.ctx || !this.master || this.muted) return;
    const ctx = this.ctx;
    const length = ctx.sampleRate * 1.4;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.Q.value = 1.2;

    const gain = ctx.createGain();
    const now = ctx.currentTime;
    filter.frequency.setValueAtTime(160, now);
    filter.frequency.exponentialRampToValueAtTime(2400, now + 0.55);
    filter.frequency.exponentialRampToValueAtTime(220, now + 1.35);
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 0.4);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    source.start(now);
    source.stop(now + 1.45);
  }
}

/** Module singleton — one soundscape per tab. */
export const audio = new AudioEngine();
