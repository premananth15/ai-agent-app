import type { DiscoveryContext } from '../../core/discovery-context.js';
import type { TechnologyDetector } from './detector.interface.js';

export class DetectorRegistry {
  private readonly detectors: TechnologyDetector[];

  constructor(detectors: TechnologyDetector[]) {
    this.detectors = detectors.sort((a, b) => a.priority - b.priority);
  }

  run(context: DiscoveryContext) {
    return this.detectors.flatMap((detector) => detector.detect(context));
  }
}
