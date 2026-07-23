import { describe, expect, it, vi } from 'vitest';
import { SystemExplanationService } from '../../src/ai/system-explanation-service.js';
import type { LLMProvider } from '../../src/ai/llm-provider.js';
import type { AIContext } from '../../src/domain/models/ai-context.js';
import { PromptBuilder } from '../../src/ai/prompt-builder.js';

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
        structureSummary: { componentCount: 1, relationshipCount: 0, unresolvedDependencyCount: 0 },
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

describe('SystemExplanationService', () => {
  it('returns a normalized explanation for a valid question', async () => {
    const provider: LLMProvider = {
      generate: vi.fn(async () => ({
        text: 'The system is a customer API.',
        model: 'demo-model',
        provider: 'mock',
        metadata: { provider: 'mock', model: 'demo-model' },
      })),
      getProviderName: () => 'mock',
    };

    const service = new SystemExplanationService(provider);
    const result = await service.explain('Explain how this system works', buildContext());

    expect(result.answer).toContain('The system is a customer API.');
    expect(result.provider).toBe('mock');
    expect(result.model).toBe('demo-model');
    expect(result.evidenceReferences).toContain('discovery: Repository discovered');
  });

  it('passes the question into the prompt builder', async () => {
    const provider: LLMProvider = {
      generate: vi.fn(async () => ({
        text: 'ok',
        model: 'demo-model',
        provider: 'mock',
        metadata: { provider: 'mock', model: 'demo-model' },
      })),
      getProviderName: () => 'mock',
    };

    const promptBuilder = {
      build: vi.fn(() => 'prompt-from-builder'),
    } as unknown as PromptBuilder;

    const service = new SystemExplanationService(provider, promptBuilder);
    await service.explain('How does it work?', buildContext());

    expect(promptBuilder.build).toHaveBeenCalledWith(buildContext());
  });

  it('calls the provider with the generated prompt and instructions', async () => {
    const provider: LLMProvider = {
      generate: vi.fn(async () => ({
        text: 'ok',
        model: 'demo-model',
        provider: 'mock',
        metadata: { provider: 'mock', model: 'demo-model' },
      })),
      getProviderName: () => 'mock',
    };

    const service = new SystemExplanationService(provider);
    await service.explain('Explain the workflow', buildContext());

    expect(provider.generate).toHaveBeenCalledWith(expect.objectContaining({
      prompt: expect.stringContaining('Explain the workflow'),
      systemInstruction: expect.stringContaining('Answer only from the supplied AIContext'),
    }));
  });

  it('handles provider failures', async () => {
    const provider: LLMProvider = {
      generate: vi.fn(async () => {
        throw new Error('provider failed');
      }),
      getProviderName: () => 'mock',
    };

    const service = new SystemExplanationService(provider);

    await expect(service.explain('Explain the workflow', buildContext())).rejects.toThrow('provider failed');
  });
});
