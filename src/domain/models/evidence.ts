export interface EvidenceRecord {
  source: string;
  detail: string;
  observedAt: string;
}

export function createEvidence(source: string, detail: string): EvidenceRecord {
  return {
    source,
    detail,
    observedAt: new Date().toISOString(),
  };
}
