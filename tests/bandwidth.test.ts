import { describe, expect, it } from 'vitest';
import { BandwidthMeter } from '../src/bandwidth';

describe('bandwidth meter', () => {
  it('estimates throughput, RTT and loss', () => {
    const meter = new BandwidthMeter(10000, 0.5);
    meter.add({ t: 0, bytes: 1250, rttMs: 20 });
    meter.add({ t: 1000, bytes: 1250, rttMs: 40, lost: 1 });
    expect(meter.rttMs()).toBe(30);
    expect(meter.minRttMs()).toBe(20);
    expect(meter.packetLossRate(1000)).toBeCloseTo(1 / 3, 3);
    expect(meter.throughputBps(1000)).toBe(2000);
  });

  it('classifies quality and prunes the window', () => {
    const meter = new BandwidthMeter(1000);
    meter.add({ t: 0, bytes: 100, rttMs: 500, lost: 1 });
    expect(meter.quality(0)).toBe('poor');
    meter.add({ t: 5000, bytes: 100, rttMs: 20 });
    expect(meter.stats(5000).samples).toBe(1);
    expect(meter.recommendQuality(5000)).toBe('good');
  });
});
