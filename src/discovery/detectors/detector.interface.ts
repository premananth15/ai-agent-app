import type { DiscoveryContext } from '../../core/discovery-context.js';
import type { DetectedFact } from '../../domain/models/universal-project.js';

export interface DetectorResult {
  factType: string;
  value: string;
  evidence: Array<{
    source: string;
    detail: string;
    observedAt: string;
  }>;
  confidence: {
    level: 'high' | 'medium' | 'low';
    score: number;
    reason: string;
  };
}

export interface TechnologyDetector {
  id: string;
  priority: number;
  detect(context: DiscoveryContext): DetectorResult[];
}

export function toDetectedFact(result: DetectorResult): DetectedFact<string> {
  return {
    value: result.value,
    evidence: result.evidence,
    confidence: result.confidence,
  };
}
