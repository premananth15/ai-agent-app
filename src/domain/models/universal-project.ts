import type { Confidence } from './confidence.js';
import type { EvidenceRecord } from './evidence.js';
import type { ComponentStatistics, UniversalComponent } from './universal-component.js';
import type { RepositoryStructure } from './repository-structure.js';
import type { ExternalDependency, RelationshipStatistics, UniversalRelationship, UnresolvedDependency } from './universal-relationship.js';

export type ProjectKind = 'application' | 'library' | 'service' | 'tool' | 'unknown';

export interface DetectedFact<T> {
  value: T;
  evidence: EvidenceRecord[];
  confidence: Confidence;
}

export interface UniversalProjectModel {
  repository: {
    name: string | null;
    path: string | null;
  };
  summary: {
    projectKind: ProjectKind;
    detectedAt: string;
  };
  files: {
    topLevelFiles: string[];
    topLevelDirectories: string[];
  };
  technologies: {
    languages: DetectedFact<string>[];
    frameworks: DetectedFact<string>[];
    packageManagers: DetectedFact<string>[];
    buildSystems: DetectedFact<string>[];
  };
  manifests: DetectedFact<string>[];
  repositoryStructure: RepositoryStructure;
  components: UniversalComponent[];
  componentStatistics: ComponentStatistics;
  relationships: UniversalRelationship[];
  externalDependencies: ExternalDependency[];
  unresolvedDependencies: UnresolvedDependency[];
  relationshipStatistics: RelationshipStatistics;
  evidence: EvidenceRecord[];
}
