import type { AIContext } from '../domain/models/ai-context.js';

export class QuestionPromptBuilder {
  build(question: string, context: AIContext): string {
    const normalizedContext = this.normalizeContext(context);

    return [
      'You are answering a question about a software system from a deterministic discovery context.',
      '',
      'System Identity',
      `- Name: ${normalizedContext.system.name}`,
      `- ID: ${normalizedContext.system.id}`,
      '',
      'Repositories',
      ...normalizedContext.repositories.map((repository) => `- ${repository.name} (${repository.id}) | kind=${repository.projectKind}`),
      '',
      'Technologies',
      ...normalizedContext.repositories.map((repository) => `- ${repository.name}: languages=${repository.technologies.languages.join(', ') || 'none'} | frameworks=${repository.technologies.frameworks.join(', ') || 'none'} | packageManagers=${repository.technologies.packageManagers.join(', ') || 'none'}`),
      '',
      'Components',
      ...normalizedContext.components.map((component) => `- ${component.id} | ${component.name} | type=${component.type} | repo=${component.repository} | path=${component.path} | confidence=${component.confidence.level}`),
      '',
      'Relationships',
      ...normalizedContext.relationships.map((relationship) => `- ${relationship.id} | ${relationship.relationshipType} | ${relationship.source} -> ${relationship.target} | repo=${relationship.repository}`),
      '',
      'Cross-Repository Relationships',
      ...normalizedContext.crossRepositoryRelationships.map((relationship) => `- ${relationship.id} | ${relationship.relationshipType} | ${relationship.sourceRepository} -> ${relationship.targetRepository} | dependency=${relationship.dependency} | resolved=${relationship.resolved}`),
      '',
      'Unresolved Dependencies',
      ...normalizedContext.unresolvedDependencies.map((dependency) => `- ${dependency.id} | repo=${dependency.repository} | dependency=${dependency.dependency} | confidence=${dependency.confidence.level}`),
      '',
      'Evidence',
      ...normalizedContext.evidence.map((evidence) => `- ${evidence.source}: ${evidence.detail}`),
      '',
      'Confidence',
      ...normalizedContext.components.map((component) => `- component:${component.id} confidence=${component.confidence.level} score=${component.confidence.score}`),
      ...normalizedContext.relationships.map((relationship) => `- relationship:${relationship.id} confidence=${relationship.confidence.level} score=${relationship.confidence.score}`),
      ...normalizedContext.unresolvedDependencies.map((dependency) => `- unresolved:${dependency.id} confidence=${dependency.confidence.level} score=${dependency.confidence.score}`),
      '',
      'User Question',
      question,
      '',
      'Instructions',
      '- The provided context is the source of truth.',
      '- Answer only using information present in the context.',
      '- Do not invent repositories, components, relationships, technologies, or dependencies.',
      '- If the answer cannot be determined from the context, explicitly say so.',
      '- Distinguish between confirmed facts and inferred conclusions.',
      '- Use evidence references where possible.',
      '- Mention uncertainty when confidence is low.',
      '- Do not claim that an unresolved dependency is a real repository or component.',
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
      crossRepositoryRelationships: [...context.crossRepositoryRelationships].sort((left, right) => left.id.localeCompare(right.id)),
      evidence: [...context.evidence].sort((left, right) => left.source.localeCompare(right.source)),
    };
  }
}
