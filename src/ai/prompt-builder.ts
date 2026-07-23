import type { AIContext } from '../domain/models/ai-context.js';

export class PromptBuilder {
  build(context: AIContext): string {
    const normalizedContext = this.normalizeContext(context);

    return [
      'You are analyzing a software system from a deterministic repository discovery context.',
      '',
      `System: ${normalizedContext.system.name}`,
      `System ID: ${normalizedContext.system.id}`,
      '',
      'Repository summaries:',
      ...normalizedContext.repositories.map((repository) => this.formatRepository(repository)),
      '',
      'Components:',
      ...normalizedContext.components.map((component) => this.formatComponent(component)),
      '',
      'Relationships:',
      ...normalizedContext.relationships.map((relationship) => this.formatRelationship(relationship)),
      '',
      'Unresolved dependencies:',
      ...normalizedContext.unresolvedDependencies.map((dependency) => this.formatUnresolvedDependency(dependency)),
      '',
      'Evidence and confidence:',
      ...normalizedContext.components.flatMap((component) => [
        `- component:${component.id} confidence=${component.confidence.level} score=${component.confidence.score} reason=${component.confidence.reason}`,
        ...component.evidence.map((evidence) => `  - ${evidence.source}: ${evidence.detail}`),
      ]),
      ...normalizedContext.relationships.flatMap((relationship) => [
        `- relationship:${relationship.id} confidence=${relationship.confidence.level} score=${relationship.confidence.score} reason=${relationship.confidence.reason}`,
        ...relationship.evidence.map((evidence) => `  - ${evidence.source}: ${evidence.detail}`),
      ]),
      ...normalizedContext.unresolvedDependencies.flatMap((dependency) => [
        `- unresolved:${dependency.id} confidence=${dependency.confidence.level} score=${dependency.confidence.score} reason=${dependency.confidence.reason}`,
        ...dependency.evidence.map((evidence) => `  - ${evidence.source}: ${evidence.detail}`),
      ]),
      ...normalizedContext.evidence.map((evidence) => `- ${evidence.source}: ${evidence.detail}`),
      '',
      'Instructions:',
      '- Do not invent facts.',
      '- Distinguish known facts from inference.',
      '- Mention uncertainty when evidence is weak or missing.',
      '- Use evidence when explaining conclusions.',
      '- Keep your answer concise and structured.',
    ].join('\n');
  }

  private normalizeContext(context: AIContext): AIContext {
    return {
      ...context,
      repositories: context.repositories.map((repository) => ({
        ...repository,
        technologies: {
          languages: [...repository.technologies.languages].sort(),
          frameworks: [...repository.technologies.frameworks].sort(),
          packageManagers: [...repository.technologies.packageManagers].sort(),
        },
      })),
      components: [...context.components].sort((left, right) => left.id.localeCompare(right.id)),
      relationships: [...context.relationships].sort((left, right) => left.id.localeCompare(right.id)),
      unresolvedDependencies: [...context.unresolvedDependencies].sort((left, right) => left.id.localeCompare(right.id)),
      evidence: [...context.evidence].sort((left, right) => left.source.localeCompare(right.source)),
    };
  }

  private formatRepository(repository: AIContext['repositories'][number]): string {
    return `- ${repository.name} (${repository.id}) | kind=${repository.projectKind} | languages=${repository.technologies.languages.join(', ') || 'none'} | frameworks=${repository.technologies.frameworks.join(', ') || 'none'} | packageManagers=${repository.technologies.packageManagers.join(', ') || 'none'} | components=${repository.structureSummary.componentCount} | relationships=${repository.structureSummary.relationshipCount}`;
  }

  private formatComponent(component: AIContext['components'][number]): string {
    return `- ${component.id} | ${component.type} | ${component.name} | repo=${component.repository} | path=${component.path} | technology=${component.technology ?? 'unknown'} | confidence=${component.confidence.level}`;
  }

  private formatRelationship(relationship: AIContext['relationships'][number]): string {
    return `- ${relationship.id} | ${relationship.relationshipType} | ${relationship.source} -> ${relationship.target} | repo=${relationship.repository} | confidence=${relationship.confidence.level}`;
  }

  private formatUnresolvedDependency(dependency: AIContext['unresolvedDependencies'][number]): string {
    return `- ${dependency.id} | repo=${dependency.repository} | dependency=${dependency.dependency} | confidence=${dependency.confidence.level}`;
  }
}
