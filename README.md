# rt-bandwidth-meter

Sliding-window throughput, RTT, and packet-loss estimator for adaptive quality switching. A TypeScript package for realtime sync, state machines, and presence that runs locally, with a test suite designed to pass completely offline.

## Problem

Adaptive media needs honest network signals. This meter estimates throughput over a sliding window, tracks EWMA RTT, and recommends a quality tier.

## Quickstart

1. Install:

```bash
npm install
```

2. Use it:

```ts
import { BandwidthMeter } from 'rt-bandwidth-meter';

const meter = new BandwidthMeter();
meter.add({ t: performance.now(), bytes: received, rttMs });
const quality = meter.recommendQuality();
```

3. Run checks:

```bash
npm run lint && npm test && npm run build
```

## Architecture

Samples prune to the trailing window on every read. Throughput spreads window bytes over the full window span; RTT blends EWMA with the observed minimum; loss rate derives from lost/total packets. Quality thresholds chain loss and RTT into good/degraded/poor.

## Usage

```ts
import { BandwidthMeter } from 'rt-bandwidth-meter';

const meter = new BandwidthMeter();
console.log(meter.stats());
```

## License

Apache-2.0. See [LICENSE](LICENSE).
