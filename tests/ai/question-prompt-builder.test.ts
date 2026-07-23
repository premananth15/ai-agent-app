import { describe, expect, it } from 'vitest';
import { QuestionPromptBuilder } from '../../src/ai/question-prompt-builder.js';
import type { AIContext } from '../../src/domain/models/ai-context.js';

function buildContext(): AIContext {
  return {
    system: { id: 'system-1', name: 'demo-system' },
    repositories: [
      {
        id: 'repo-1',
        name: 'session-management',
        path: '/repos/session-management',
        projectKind: 'service',
        technologies: { languages: ['TypeScript'], frameworks: ['Fastify'], packageManagers: ['npm'] },
        structureSummary: { componentCount: 1, relationshipCount: 0, unresolvedDependencyCount: 1 },
      },
    ],
    components: [
      {
        id: 'component-1',
        name: 'SessionService',
        type: 'SERVICE',
        repository: 'repo-1',
        path: '/repos/session-management/src/session.ts',
        technology: 'TypeScript',
        confidence: { level: 'high', score: 0.95, reason: 'Explicit match' },
        evidence: [{ source: 'component-discovery', detail: 'Found a service component', observedAt: '2024-01-01T00:00:00.000Z' }],
      },
    ],
    relationships: [],
    unresolvedDependencies: [
      {
        id: 'dep-1',
        repository: 'repo-1',
        dependency: '@company/missing-client',
        resolved: false,
        confidence: { level: 'low', score: 0.2, reason: 'No repository match' },
        evidence: [{ source: 'repository-catalog', detail: 'Dependency unresolved', observedAt: '2024-01-01T00:00:00.000Z' }],
      },
    ],
    crossRepositoryRelationships: [],
    evidence: [{ source: 'system-analyzer', detail: 'Repository analyzed', observedAt: '2024-01-01T00:00:00.000Z' }],
    summary: {
      repositoryCount: 1,
      componentCount: 1,
      relationshipCount: 0,
      unresolvedDependencyCount: 1,
      crossRepositoryRelationshipCount: 0,
    },
  };
}

describe('QuestionPromptBuilder', () => {
  it('includes the question and context sections', () => {
    const builder = new QuestionPromptBuilder();
    const prompt = builder.build('Which repository contains the session service?', buildContext());

    expect(prompt).toContain('User Question');
    expect(prompt).toContain('Which repository contains the session service?');
    expect(prompt).toContain('System Identity');
    expect(prompt).toContain('Repositories');
    expect(prompt).toContain('Components');
  });

  it('includes evidence and unresolved dependency details', () => {
    const builder = new QuestionPromptBuilder();
    const prompt = builder.build('What is @company/missing-client?', buildContext());

    expect(prompt).toContain('Evidence');
    expect(prompt).toContain('Unresolved Dependencies');
    expect(prompt).toContain('@company/missing-client');
  });

  it('instructs the model to avoid hallucinations', () => {
    const builder = new QuestionPromptBuilder();
    const prompt = builder.build('How is this connected?', buildContext());

    expect(prompt).toContain('Do not invent');
    expect(prompt).toContain('If the answer cannot be determined');
  });
});
