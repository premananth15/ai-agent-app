import { describe, expect, it } from 'vitest';
import { PromptBuilder } from '../../src/ai/prompt-builder.js';
import type { AIContext } from '../../src/domain/models/ai-context.js';

function buildContext(): AIContext {
  return {
    system: { id: 'system-1', name: 'demo-system' },
    repositories: [
      {
        id: 'repo-1',
        name: 'customer-api',
        path: '/repos/customer-api',
        projectKind: 'application',
        technologies: { languages: ['TypeScript'], frameworks: ['Fastify'], packageManagers: ['npm'] },
        structureSummary: { componentCount: 2, relationshipCount: 1, unresolvedDependencyCount: 1 },
      },
    ],
    components: [
      {
        id: 'component-1',
        name: 'UserRoute',
        type: 'API_ROUTE',
        repository: 'repo-1',
        path: '/repos/customer-api/src/user.ts',
        technology: 'TypeScript',
        confidence: { level: 'high', score: 0.9, reason: 'Explicit path match' },
        evidence: [{ source: 'component-discovery', detail: 'Found a route-like file.', observedAt: '2024-01-01T00:00:00.000Z' }],
      },
    ],
    relationships: [
      {
        id: 'rel-1',
        source: 'component-1',
        target: 'component-2',
        relationshipType: 'IMPORTS',
        repository: 'repo-1',
        confidence: { level: 'medium', score: 0.6, reason: 'Import found' },
        evidence: [{ source: 'relationship-discovery', detail: 'Matched import.', observedAt: '2024-01-01T00:00:00.000Z' }],
      },
    ],
    unresolvedDependencies: [
      {
        id: 'unresolved-1',
        repository: 'repo-1',
        dependency: '@company/missing-client',
        resolved: false,
        confidence: { level: 'low', score: 0.2, reason: 'No repository match' },
        evidence: [{ source: 'repository-catalog', detail: 'Could not resolve.', observedAt: '2024-01-01T00:00:00.000Z' }],
      },
    ],
    crossRepositoryRelationships: [],
    evidence: [{ source: 'system-analyzer', detail: 'Analyzed repository.', observedAt: '2024-01-01T00:00:00.000Z' }],
    summary: {
      repositoryCount: 1,
      componentCount: 1,
      relationshipCount: 1,
      unresolvedDependencyCount: 1,
      crossRepositoryRelationshipCount: 0,
    },
  };
}

describe('PromptBuilder', () => {
  it('includes system identity', () => {
    const builder = new PromptBuilder();
    const prompt = builder.build(buildContext());

    expect(prompt).toContain('System: demo-system');
    expect(prompt).toContain('System ID: system-1');
  });

  it('includes repositories', () => {
    const builder = new PromptBuilder();
    const prompt = builder.build(buildContext());

    expect(prompt).toContain('customer-api');
    expect(prompt).toContain('application');
  });

  it('includes components', () => {
    const builder = new PromptBuilder();
    const prompt = builder.build(buildContext());

    expect(prompt).toContain('UserRoute');
    expect(prompt).toContain('API_ROUTE');
  });

  it('includes relationships', () => {
    const builder = new PromptBuilder();
    const prompt = builder.build(buildContext());

    expect(prompt).toContain('IMPORTS');
    expect(prompt).toContain('component-1');
  });

  it('includes unresolved dependencies', () => {
    const builder = new PromptBuilder();
    const prompt = builder.build(buildContext());

    expect(prompt).toContain('@company/missing-client');
  });

  it('includes evidence and confidence', () => {
    const builder = new PromptBuilder();
    const prompt = builder.build(buildContext());

    expect(prompt).toContain('component-discovery');
    expect(prompt).toContain('confidence=high');
  });

  it('includes anti-hallucination instructions', () => {
    const builder = new PromptBuilder();
    const prompt = builder.build(buildContext());

    expect(prompt).toContain('Do not invent facts');
    expect(prompt).toContain('Mention uncertainty');
  });

  it('produces deterministic output', () => {
    const builder = new PromptBuilder();
    const first = builder.build(buildContext());
    const second = builder.build(buildContext());

    expect(first).toBe(second);
  });
});
