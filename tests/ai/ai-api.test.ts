import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { buildApp } from '../../src/app/app.js';
import type { LLMProvider } from '../../src/ai/llm-provider.js';

describe('AI API', () => {
  it('returns an explanation for a valid request', async () => {
    const provider: LLMProvider = {
      generate: vi.fn(async () => ({
        text: 'The system is a customer API.',
        model: 'demo-model',
        provider: 'mock',
        metadata: { provider: 'mock', model: 'demo-model' },
      })),
      getProviderName: () => 'mock',
    };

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
    const app = await buildApp({ llmProvider: { generate: vi.fn(async () => ({ text: 'ok', model: 'demo-model', provider: 'mock', metadata: { provider: 'mock', model: 'demo-model' } })), getProviderName: () => 'mock' } });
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
    const app = await buildApp({ llmProvider: { generate: vi.fn(async () => ({ text: 'ok', model: 'demo-model', provider: 'mock', metadata: { provider: 'mock', model: 'demo-model' } })), getProviderName: () => 'mock' } });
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
});
