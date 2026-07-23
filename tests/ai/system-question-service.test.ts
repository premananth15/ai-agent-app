import { describe, expect, it, vi } from 'vitest';
import { SystemQuestionService } from '../../src/ai/system-question-service.js';
import type { LLMProvider } from '../../src/ai/llm-provider.js';
import type { AIContext } from '../../src/domain/models/ai-context.js';
import { QuestionPromptBuilder } from '../../src/ai/question-prompt-builder.js';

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
    components: [],
    relationships: [],
    unresolvedDependencies: [],
    crossRepositoryRelationships: [],
    evidence: [{ source: 'discovery', detail: 'Repository discovered', observedAt: '2024-01-01T00:00:00.000Z' }],
    summary: {
      repositoryCount: 1,
      componentCount: 0,
      relationshipCount: 0,
      unresolvedDependencyCount: 0,
      crossRepositoryRelationshipCount: 0,
    },
  };
}

describe('SystemQuestionService', () => {
  it('normalizes provider responses', async () => {
    const provider: LLMProvider = {
      generate: vi.fn(async () => ({
        text: 'The session-management repository contains the session service.',
        model: 'demo-model',
        provider: 'mock',
        metadata: { provider: 'mock', model: 'demo-model' },
      })),
      getProviderName: () => 'mock',
    };

    const service = new SystemQuestionService(provider);
    const result = await service.answer('Which repository contains the session service?', buildContext());

    expect(result.answer).toContain('session-management');
    expect(result.provider).toBe('mock');
    expect(result.model).toBe('demo-model');
    expect(result.evidenceReferences).toContain('discovery: Repository discovered');
  });

  it('uses the prompt builder and provider correctly', async () => {
    const provider: LLMProvider = {
      generate: vi.fn(async () => ({
        text: 'insufficient evidence',
        model: 'demo-model',
        provider: 'mock',
        metadata: { provider: 'mock', model: 'demo-model' },
      })),
      getProviderName: () => 'mock',
    };

    const promptBuilder = {
      build: vi.fn(() => 'prompt-from-builder'),
    } as unknown as QuestionPromptBuilder;

    const service = new SystemQuestionService(provider, promptBuilder);
    await service.answer('How is it connected?', buildContext());

    expect(promptBuilder.build).toHaveBeenCalledWith('How is it connected?', buildContext());
    expect(provider.generate).toHaveBeenCalledWith(expect.objectContaining({
      prompt: expect.stringContaining('prompt-from-builder'),
      systemInstruction: expect.stringContaining('source of truth'),
    }));
  });
});
