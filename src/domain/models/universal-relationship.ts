import type { Confidence } from './confidence.js';
import type { EvidenceRecord } from './evidence.js';

export type RelationshipType = 'IMPORTS' | 'DEPENDS_ON' | 'CALLS' | 'CONTAINS' | 'IMPLEMENTS' | 'EXTENDS' | 'REFERENCES' | 'UNKNOWN';

export interface UniversalRelationship {
  id: string;
  sourceComponentId: string;
  targetComponentId: string;
  type: RelationshipType;
  evidence: EvidenceRecord[];
  confidence: Confidence;
}

export interface ExternalDependency {
  name: string;
  ecosystem: string;
  sourceComponentId: string;
  evidence: EvidenceRecord[];
  confidence: Confidence;
}

export interface UnresolvedDependency {
  sourceComponentId: string;
  reference: string;
  type: 'INTERNAL' | 'EXTERNAL';
  evidence: EvidenceRecord[];
  confidence: Confidence;
}

export interface RelationshipStatistics {
  total: number;
  imports: number;
  dependsOn: number;
  contains: number;
}
