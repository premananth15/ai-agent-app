import type { Confidence } from './confidence.js';
import type { EvidenceRecord } from './evidence.js';
import type { UniversalProjectModel } from './universal-project.js';

export interface RepositoryDescriptor {
  name: string;
  path: string;
  aliases?: string[];
}

export interface UniversalRepository {
  id: string;
  name: string;
  path: string;
  aliases?: string[];
  project: UniversalProjectModel;
  technologySummary: {
    languages: string[];
    frameworks: string[];
    packageManagers: string[];
  };
  evidence: EvidenceRecord[];
  confidence: Confidence;
}

export type CrossRepositoryRelationshipType = 'DEPENDS_ON_REPOSITORY' | 'DEPENDS_ON_SERVICE' | 'DEPENDS_ON_PACKAGE' | 'UNKNOWN';

export interface CrossRepositoryRelationship {
  id: string;
  sourceRepositoryId: string;
  targetRepositoryId: string | null;
  type: CrossRepositoryRelationshipType;
  dependency: string;
  evidence: EvidenceRecord[];
  confidence: Confidence;
  resolved: boolean;
}

export interface CrossRepositoryUnresolvedDependency {
  sourceRepositoryId: string;
  dependency: string;
  resolved: boolean;
  evidence: EvidenceRecord[];
  confidence: Confidence;
}

export interface UniversalSystemModel {
  id: string;
  name: string;
  repositories: UniversalRepository[];
  crossRepositoryRelationships: CrossRepositoryRelationship[];
  externalDependencies: Array<{
    name: string;
    ecosystem: string;
    sourceComponentId: string;
    evidence: EvidenceRecord[];
    confidence: Confidence;
  }>;
  unresolvedDependencies: CrossRepositoryUnresolvedDependency[];
  evidence: EvidenceRecord[];
  confidence: Confidence;
  summary: {
    repositoryCount: number;
    resolvedCrossRepositoryDependencies: number;
    unresolvedCrossRepositoryDependencies: number;
  };
}
