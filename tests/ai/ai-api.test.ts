import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { buildApp } from '../../src/app/app.js';
import type { LLMProvider } from '../../src/ai/llm-provider.js';

function createMockProvider(responseText: string, providerName = 'mock') {
  return {
    generate: vi.fn(async () => ({
      text: responseText,
      model: 'demo-model',
      provider: providerName,
      metadata: { provider: providerName, model: 'demo-model' },
    })),
    getProviderName: () => providerName,
  } as LLMProvider;
}

describe('AI API', () => {
  it('returns an explanation for a valid request', async () => {
    const provider = createMockProvider('The system is a customer API.');

    const app = await buildApp({ llmProvider: provider });
    const response = await app.inject({
      method: 'POST',
      url: '/api/v1/ai/explain',
      payload: {
        question: 'Explain how this system works',
        system: {
          systemName: 'demo-system',
          repositories: [
            { name: 'customer-api', path: path.resolve('.') },
          ],
        },
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().answer).toBeDefined();
    expect(response.json().provider).toBe('mock');
  });

  it('rejects empty questions', async () => {
    const app = await buildApp({ llmProvider: createMockProvider('ok') });
    const response = await app.inject({
      method: 'POST',
      url: '/api/v1/ai/explain',
      payload: {
        question: '   ',
        system: {
          systemName: 'demo-system',
          repositories: [],
        },
      },
    });

    expect(response.statusCode).toBe(400);
    expect(response.json().error.code).toBe('INVALID_REQUEST');
  });

  it('rejects invalid system input', async () => {
    const app = await buildApp({ llmProvider: createMockProvider('ok') });
    const response = await app.inject({
      method: 'POST',
      url: '/api/v1/ai/explain',
      payload: {
        question: 'Explain this',
        system: {
          systemName: '',
          repositories: [{ name: '', path: '/tmp/customer-api' }],
        },
      },
    });

    expect(response.statusCode).toBe(400);
    expect(response.json().error.code).toBe('INVALID_REQUEST');
  });

  it('answers a valid question request', async () => {
    const app = await buildApp({ llmProvider: createMockProvider('The session-management repository contains the session service.') });
    const response = await app.inject({
      method: 'POST',
      url: '/api/v1/ai/question',
      payload: {
        question: 'Which repository contains the session service?',
        system: {
          systemName: 'demo-system',
          repositories: [
            { name: 'session-management', path: path.resolve('.') },
          ],
        },
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().answer).toContain('session-management');
  });

  it('rejects missing question text', async () => {
    const app = await buildApp({ llmProvider: createMockProvider('ok') });
    const response = await app.inject({
      method: 'POST',
      url: '/api/v1/ai/question',
      payload: {
        question: '   ',
        system: {
          systemName: 'demo-system',
          repositories: [{ name: 'customer-api', path: path.resolve('.') }],
        },
      },
    });

    expect(response.statusCode).toBe(400);
    expect(response.json().error.code).toBe('INVALID_REQUEST');
  });

  it('rejects missing repositories', async () => {
    const app = await buildApp({ llmProvider: createMockProvider('ok') });
    const response = await app.inject({
      method: 'POST',
      url: '/api/v1/ai/question',
      payload: {
        question: 'Which repository is relevant?',
        system: {
          systemName: 'demo-system',
          repositories: [],
        },
      },
    });

    expect(response.statusCode).toBe(400);
    expect(response.json().error.code).toBe('INVALID_REQUEST');
  });

  it('handles direct evidence questions', async () => {
    const app = await buildApp({ llmProvider: createMockProvider('The session-management repository contains the session service.') });
    const response = await app.inject({
      method: 'POST',
      url: '/api/v1/ai/question',
      payload: {
        question: 'Which repository contains the session service?',
        system: {
          systemName: 'demo-system',
          repositories: [{ name: 'session-management', path: path.resolve('.') }],
        },
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().confidence).toBeDefined();
  });

  it('handles cross-repository questions', async () => {
    const app = await buildApp({ llmProvider: createMockProvider('customer-api depends on session-management through a repository-level relationship.') });
    const response = await app.inject({
      method: 'POST',
      url: '/api/v1/ai/question',
      payload: {
        question: 'How is customer-api connected to session-management?',
        system: {
          systemName: 'demo-system',
          repositories: [
            { name: 'customer-api', path: path.resolve('.') },
            { name: 'session-management', path: path.resolve('..') },
          ],
        },
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().answer).toContain('relationship');
  });

  it('handles unresolved dependency questions', async () => {
    const app = await buildApp({ llmProvider: createMockProvider('The dependency is unresolved in the available context.') });
    const response = await app.inject({
      method: 'POST',
      url: '/api/v1/ai/question',
      payload: {
        question: 'What is @company/missing-client?',
        system: {
          systemName: 'demo-system',
          repositories: [{ name: 'customer-api', path: path.resolve('.') }],
        },
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().answer).toContain('unresolved');
  });

  it('handles insufficient evidence questions', async () => {
    const app = await buildApp({ llmProvider: createMockProvider('Insufficient evidence in the provided context to answer this question.') });
    const response = await app.inject({
      method: 'POST',
      url: '/api/v1/ai/question',
      payload: {
        question: 'Which database technology is used in production?',
        system: {
          systemName: 'demo-system',
          repositories: [{ name: 'customer-api', path: path.resolve('.') }],
        },
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().confidence).toBe('low');
  });

  it('handles provider failures', async () => {
    const provider: LLMProvider = {
      generate: vi.fn(async () => {
        throw new Error('provider failed');
      }),
      getProviderName: () => 'mock',
    };

    const app = await buildApp({ llmProvider: provider });
    const response = await app.inject({
      method: 'POST',
      url: '/api/v1/ai/question',
      payload: {
        question: 'Which repository contains the session service?',
        system: {
          systemName: 'demo-system',
          repositories: [{ name: 'session-management', path: path.resolve('.') }],
        },
      },
    });

    expect(response.statusCode).toBe(400);
    expect(response.json().error.code).toBe('INVALID_REQUEST');
  });
});
