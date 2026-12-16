export interface BandwidthSample {
  t: number;
  bytes: number;
  rttMs?: number;
  lost?: number;
}

export type Quality = 'good' | 'degraded' | 'poor';

export class BandwidthMeter {
  private samples: BandwidthSample[] = [];
  private rttEwma: number | null = null;

  constructor(
    private windowMs = 10000,
    private ewmaAlpha = 0.2,
  ) {}

  add(sample: BandwidthSample): void {
    this.prune(sample.t);
    if (!this.samples.length) this.rttEwma = null;
    this.samples.push({ ...sample });
    if (sample.rttMs !== undefined) {
      this.rttEwma = this.rttEwma === null
        ? sample.rttMs
        : this.ewmaAlpha * sample.rttMs + (1 - this.ewmaAlpha) * this.rttEwma;
    }
    this.prune(sample.t);
  }

  private prune(now: number): void {
    this.samples = this.samples.filter((s) => now - s.t <= this.windowMs);
  }

  throughputBps(now?: number): number {
    const at = now ?? this.samples[this.samples.length - 1]?.t ?? 0;
    this.prune(at);
    const totalBytes = this.samples.reduce((sum, s) => sum + s.bytes, 0);
    const spanSeconds = Math.max(this.windowMs / 1000, 0.001);
    return Math.round((totalBytes * 8) / spanSeconds);
  }

  rttMs(): number | null {
    return this.rttEwma === null ? null : Math.round(this.rttEwma * 100) / 100;
  }

  minRttMs(): number | null {
    const rtts = this.samples
      .map((s) => s.rttMs).filter((v): v is number => v !== undefined);
    return rtts.length ? Math.min(...rtts) : null;
  }

  packetLossRate(now?: number): number {
    const at = now ?? this.samples[this.samples.length - 1]?.t ?? 0;
    this.prune(at);
    const lost = this.samples.reduce((sum, s) => sum + (s.lost ?? 0), 0);
    const total = this.samples.length + lost;
    return total ? Math.round((lost / total) * 10000) / 10000 : 0;
  }

  quality(now?: number): Quality {
    const loss = this.packetLossRate(now);
    const rtt = this.rttMs() ?? 0;
    if (loss >= 0.05 || rtt >= 400) return 'poor';
    if (loss >= 0.01 || rtt >= 150) return 'degraded';
    return 'good';
  }

  recommendQuality(now?: number): Quality {
    return this.quality(now);
  }

  stats(now?: number): { throughputBps: number; rttMs: number | null; minRttMs: number | null; lossRate: number; quality: Quality; samples: number } {
    return {
      throughputBps: this.throughputBps(now),
      rttMs: this.rttMs(),
      minRttMs: this.minRttMs(),
      lossRate: this.packetLossRate(now),
      quality: this.quality(now),
      samples: this.samples.length,
    };
  }
}
