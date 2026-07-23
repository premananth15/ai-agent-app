import type { Confidence } from './confidence.js';
import type { EvidenceRecord } from './evidence.js';

export interface AIContextRepository {
  id: string;
  name: string;
  path: string;
  projectKind: string;
  technologies: {
    languages: string[];
    frameworks: string[];
    packageManagers: string[];
  };
  structureSummary: {
    componentCount: number;
    relationshipCount: number;
    unresolvedDependencyCount: number;
  };
}

export interface AIContextComponent {
  id: string;
  name: string;
  type: string;
  repository: string;
  path: string;
  technology: string | null;
  confidence: Confidence;
  evidence: EvidenceRecord[];
}

export interface AIContextRelationship {
  id: string;
  source: string;
  target: string;
  relationshipType: string;
  repository: string;
  confidence: Confidence;
  evidence: EvidenceRecord[];
}

export interface AIContextUnresolvedDependency {
  id: string;
  repository: string;
  dependency: string;
  resolved: boolean;
  confidence: Confidence;
  evidence: EvidenceRecord[];
}

export interface AIContextCrossRepositoryRelationship {
  id: string;
  sourceRepository: string;
  targetRepository: string | null;
  relationshipType: string;
  dependency: string;
  confidence: Confidence;
  evidence: EvidenceRecord[];
  resolved: boolean;
}

export interface AIContextSummary {
  repositoryCount: number;
  componentCount: number;
  relationshipCount: number;
  unresolvedDependencyCount: number;
  crossRepositoryRelationshipCount: number;
}

export interface AIContext {
  system: {
    id: string;
    name: string;
  };
  repositories: AIContextRepository[];
  components: AIContextComponent[];
  relationships: AIContextRelationship[];
  unresolvedDependencies: AIContextUnresolvedDependency[];
  crossRepositoryRelationships: AIContextCrossRepositoryRelationship[];
  evidence: EvidenceRecord[];
  summary: AIContextSummary;
}
