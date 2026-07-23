export type ConfidenceLevel = 'high' | 'medium' | 'low';

export interface Confidence {
  level: ConfidenceLevel;
  score: number;
  reason: string;
}

export function createConfidence(
  level: ConfidenceLevel,
  score: number,
  reason: string,
): Confidence {
  return {
    level,
    score: Math.max(0, Math.min(1, score)),
    reason,
  };
}
