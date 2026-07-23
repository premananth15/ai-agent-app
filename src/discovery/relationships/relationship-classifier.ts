import { createConfidence } from '../../domain/models/confidence.js';
import { createEvidence } from '../../domain/models/evidence.js';
import type { UniversalRelationship } from '../../domain/models/universal-relationship.js';
import type { UniversalComponent } from '../../domain/models/universal-component.js';
import { RELATIONSHIP_RULES } from './relationship-rules.js';

export interface RelationshipCandidate {
  sourceComponent: UniversalComponent;
  targetComponent?: UniversalComponent;
  reference: string;
  sourceFilePath: string;
  type: 'IMPORTS' | 'DEPENDS_ON';
  rawMatch: string;
}

export function classifyRelationship(candidate: RelationshipCandidate): UniversalRelationship | null {
  if (!candidate.targetComponent) {
    return null;
  }

  const type = candidate.type;
  const confidence = createConfidence('high', 0.94, 'Resolved an internal dependency reference to a discovered component.');
  const evidence = [
    createEvidence('import-statement', `${candidate.sourceFilePath} references ${candidate.reference}`),
  ];

  return {
    id: createRelationshipId(candidate.sourceComponent.id, type, candidate.targetComponent.id),
    sourceComponentId: candidate.sourceComponent.id,
    targetComponentId: candidate.targetComponent.id,
    type,
    evidence,
    confidence,
  };
}

function createRelationshipId(sourceId: string, type: string, targetId: string): string {
  return `${sourceId}:${type.toLowerCase()}:${targetId}`;
}
