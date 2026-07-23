import fs from 'node:fs';
import path from 'node:path';
import { createConfidence } from '../../domain/models/confidence.js';
import { createEvidence } from '../../domain/models/evidence.js';
import type { UniversalComponent } from '../../domain/models/universal-component.js';
import type { ExternalDependency, UniversalRelationship, UnresolvedDependency } from '../../domain/models/universal-relationship.js';
import { EXTERNAL_DEPENDENCY_PREFIXES, RELATIONSHIP_RULES } from './relationship-rules.js';
import { DependencyResolver } from './dependency-resolver.js';
import { classifyRelationship } from './relationship-classifier.js';

export class RelationshipDiscovery {
  constructor(private readonly resolver = new DependencyResolver()) {}

  discoverRelationships(components: UniversalComponent[], repositoryRoot: string): {
    relationships: UniversalRelationship[];
    externalDependencies: ExternalDependency[];
    unresolvedDependencies: UnresolvedDependency[];
  } {
    const relationships: UniversalRelationship[] = [];
    const externalDependencies: ExternalDependency[] = [];
    const unresolvedDependencies: UnresolvedDependency[] = [];

    const componentByPath = new Map(components.map((component) => [component.path, component]));

    for (const component of components) {
      const sourceFilePath = component.path;
      if (!fs.existsSync(sourceFilePath)) {
        continue;
      }

      const content = fs.readFileSync(sourceFilePath, 'utf8');
      for (const rule of RELATIONSHIP_RULES) {
        const matches = content.matchAll(rule.pattern);
        for (const match of matches) {
          const reference = match[1];
          if (!reference) {
            continue;
          }

          if (this.isExternalReference(reference)) {
            externalDependencies.push({
              name: reference,
              ecosystem: 'unknown',
              sourceComponentId: component.id,
              evidence: [createEvidence('import-statement', `${sourceFilePath} references ${reference}`)],
              confidence: createConfidence('medium', 0.65, 'The reference appears to be an external dependency.'),
            });
            continue;
          }

          const resolvedTarget = this.resolver.resolveInternalTarget(sourceFilePath, reference, repositoryRoot);
          const targetComponent = resolvedTarget ? componentByPath.get(resolvedTarget) : undefined;
          if (targetComponent) {
            const relationship = classifyRelationship({
              sourceComponent: component,
              targetComponent,
              reference,
              sourceFilePath,
              type: rule.type,
              rawMatch: reference,
            });
            if (relationship) {
              relationships.push(relationship);
            }
          } else {
            unresolvedDependencies.push({
              sourceComponentId: component.id,
              reference,
              type: 'INTERNAL',
              evidence: [createEvidence('import-statement', `${sourceFilePath} references ${reference}`)],
              confidence: createConfidence('medium', 0.55, 'The reference could not be resolved to a discovered component.'),
            });
          }
        }
      }
    }

    return {
      relationships,
      externalDependencies,
      unresolvedDependencies,
    };
  }

  private isExternalReference(reference: string): boolean {
    return EXTERNAL_DEPENDENCY_PREFIXES.some((prefix) => reference.startsWith(prefix)) || reference.startsWith('http');
  }
}
