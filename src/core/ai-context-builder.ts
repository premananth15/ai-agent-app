import { createEvidence } from '../domain/models/evidence.js';
import type { Confidence } from '../domain/models/confidence.js';
import type { AIContext, AIContextComponent, AIContextCrossRepositoryRelationship, AIContextRelationship, AIContextRepository, AIContextSummary, AIContextUnresolvedDependency } from '../domain/models/ai-context.js';
import type { UniversalSystemModel } from '../domain/models/universal-system.js';

export class AIContextBuilder {
  build(systemModel: UniversalSystemModel): AIContext {
    const repositories: AIContextRepository[] = systemModel.repositories.map((repository) => ({
      id: repository.id,
      name: repository.name,
      path: repository.path,
      projectKind: repository.project.summary.projectKind,
      technologies: {
        languages: repository.project.technologies.languages.map((language) => language.value),
        frameworks: repository.project.technologies.frameworks.map((framework) => framework.value),
        packageManagers: repository.project.technologies.packageManagers.map((manager) => manager.value),
      },
      structureSummary: {
        componentCount: repository.project.components.length,
        relationshipCount: repository.project.relationships.length,
        unresolvedDependencyCount: repository.project.unresolvedDependencies.length,
      },
    }));

    const components: AIContextComponent[] = systemModel.repositories.flatMap((repository) =>
      repository.project.components.map((component) => ({
        id: component.id,
        name: component.name,
        type: component.type,
        repository: repository.id,
        path: component.path,
        technology: component.technology ?? null,
        confidence: component.confidence,
        evidence: component.evidence,
      })),
    );

    const relationships: AIContextRelationship[] = systemModel.repositories.flatMap((repository) =>
      repository.project.relationships.map((relationship) => ({
        id: relationship.id,
        source: relationship.sourceComponentId,
        target: relationship.targetComponentId,
        relationshipType: relationship.type,
        repository: repository.id,
        confidence: relationship.confidence,
        evidence: relationship.evidence,
      })),
    );

    const unresolvedDependencies: AIContextUnresolvedDependency[] = systemModel.repositories.flatMap((repository) =>
      repository.project.unresolvedDependencies.map((dependency) => ({
        id: `${repository.id}:${dependency.reference}`,
        repository: repository.id,
        dependency: dependency.reference,
        resolved: false,
        confidence: dependency.confidence,
        evidence: dependency.evidence,
      })),
    );

    const crossRepositoryRelationships: AIContextCrossRepositoryRelationship[] = systemModel.crossRepositoryRelationships.map((relationship) => ({
      id: relationship.id,
      sourceRepository: relationship.sourceRepositoryId,
      targetRepository: relationship.targetRepositoryId,
      relationshipType: relationship.type,
      dependency: relationship.dependency,
      confidence: relationship.confidence,
      evidence: relationship.evidence,
      resolved: relationship.resolved,
    }));

    const summary: AIContextSummary = {
      repositoryCount: repositories.length,
      componentCount: components.length,
      relationshipCount: relationships.length,
      unresolvedDependencyCount: unresolvedDependencies.length,
      crossRepositoryRelationshipCount: crossRepositoryRelationships.length,
    };

    return {
      system: {
        id: systemModel.id,
        name: systemModel.name,
      },
      repositories,
      components,
      relationships,
      unresolvedDependencies,
      crossRepositoryRelationships,
      evidence: systemModel.evidence ?? [createEvidence('ai-context-builder', 'AI context built from deterministic discovery output.')],
      summary,
    };
  }
}
