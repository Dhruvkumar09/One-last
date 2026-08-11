import { base64ToBytes, bytesToPcm16, peakAmplitude, pcm16ToFloat, sampleRateFromMimeType } from './audio/pcm';

/**
 * Plays the model's streamed PCM by scheduling each chunk back to back.
 *
 * Interruption is the hard requirement here: `stop()` must silence output
 * within a frame, so scheduled sources are tracked and killed individually
 * rather than waiting for the queue to drain.
 */
export class AudioPlayer {
  private ctx: AudioContext | null = null;
  private gain: GainNode | null = null;
  private playHead = 0;
  private sources = new Set<AudioBufferSourceNode>();
  private levelTimer: number | null = null;
  private currentLevel = 0;

  constructor(private onLevel: (level: number) => void) {}

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      this.ctx = new AudioContext();
      this.gain = this.ctx.createGain();
      this.gain.connect(this.ctx.destination);
      this.playHead = this.ctx.currentTime;
    }
    return this.ctx;
  }

  /** Must be called from a user gesture so autoplay policy lets audio through. */
  async unlock(): Promise<void> {
    const ctx = this.ensureContext();
    if (ctx.state === 'suspended') await ctx.resume();
  }

  get isPlaying(): boolean {
    return this.sources.size > 0;
  }

  async enqueue(base64: string, mimeType?: string): Promise<void> {
    const ctx = this.ensureContext();
    if (ctx.state === 'suspended') await ctx.resume();

    const pcm = bytesToPcm16(base64ToBytes(base64));
    if (pcm.length === 0) return;

    const samples = pcm16ToFloat(pcm);
    const rate = sampleRateFromMimeType(mimeType);

    const buffer = ctx.createBuffer(1, samples.length, rate);
    buffer.getChannelData(0).set(samples);

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(this.gain!);

    const startAt = Math.max(ctx.currentTime + 0.02, this.playHead);
    source.start(startAt);
    this.playHead = startAt + buffer.duration;

    this.sources.add(source);
    source.onended = () => {
      this.sources.delete(source);
      if (this.sources.size === 0) this.setLevel(0);
    };

    this.currentLevel = peakAmplitude(samples);
    this.startLevelPump();
  }

  private startLevelPump(): void {
    if (this.levelTimer !== null) return;
    this.levelTimer = window.setInterval(() => {
      if (this.sources.size === 0) {
        this.setLevel(0);
        if (this.levelTimer !== null) {
          window.clearInterval(this.levelTimer);
          this.levelTimer = null;
        }
        return;
      }
      // Cheap organic movement; exact per-sample envelope is not worth the cost.
      const jitter = 0.75 + Math.random() * 0.35;
      this.setLevel(Math.min(1, this.currentLevel * jitter));
    }, 60);
  }

  private setLevel(level: number): void {
    this.onLevel(level);
  }

  /** Immediate silence, used when the user interrupts. */
  stop(): void {
    for (const source of this.sources) {
      try {
        source.onended = null;
        source.stop();
        source.disconnect();
      } catch {
        /* already finished */
      }
    }
    this.sources.clear();
    if (this.ctx) this.playHead = this.ctx.currentTime;
    if (this.levelTimer !== null) {
      window.clearInterval(this.levelTimer);
      this.levelTimer = null;
    }
    this.setLevel(0);
  }

  async close(): Promise<void> {
    this.stop();
    if (this.ctx) {
      await this.ctx.close().catch(() => {});
      this.ctx = null;
      this.gain = null;
    }
  }
}
