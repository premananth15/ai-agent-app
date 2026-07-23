import { describe, expect, it, vi } from 'vitest';
import { OllamaProvider } from '../../src/ai/ollama-provider.js';

interface MockResponseLike {
  ok: boolean;
  status?: number;
  json: () => Promise<unknown>;
}

const createMockResponse = (overrides: Partial<MockResponseLike> = {}) => {
  return {
    ok: true,
    json: async () => ({ response: 'ok', done: true }),
    ...overrides,
  } as MockResponseLike;
};

describe('OllamaProvider', () => {
  it('constructs a request to the configured Ollama endpoint', async () => {
    const fetchImpl = vi.fn(async () => createMockResponse());

    const provider = new OllamaProvider({ baseUrl: 'http://example.test:11434', model: 'test-model', fetchImpl });
    await provider.generate({ prompt: 'hello', temperature: 0.4 });

    expect(fetchImpl).toHaveBeenCalledWith('http://example.test:11434/api/generate', expect.objectContaining({
      method: 'POST',
      headers: { 'content-type': 'application/json' },
    }));
  });

  it('normalizes Ollama responses', async () => {
    const fetchImpl = vi.fn(async () => createMockResponse({
      json: async () => ({ response: 'hello world', done: true, model: 'custom-model' }),
    }));

    const provider = new OllamaProvider({ fetchImpl });
    const response = await provider.generate({ prompt: 'hello' });

    expect(response.text).toBe('hello world');
    expect(response.provider).toBe('ollama');
    expect(response.model).toBe('custom-model');
  });

  it('throws on connection failures', async () => {
    const provider = new OllamaProvider({ fetchImpl: vi.fn(async () => { throw new Error('connect failed'); }) as unknown as (input: string, init?: { method?: string; headers?: Record<string, string>; body?: string }) => Promise<MockResponseLike> });

    await expect(provider.generate({ prompt: 'hello' })).rejects.toThrow('Ollama provider failed: connect failed');
  });

  it('throws on HTTP failures', async () => {
    const provider = new OllamaProvider({ fetchImpl: vi.fn(async () => ({ ok: false, status: 500 })) as unknown as (input: string, init?: { method?: string; headers?: Record<string, string>; body?: string }) => Promise<MockResponseLike> });

    await expect(provider.generate({ prompt: 'hello' })).rejects.toThrow('Ollama provider failed: Ollama request failed with status 500');
  });

  it('uses the configured model', async () => {
    const fetchImpl = vi.fn(async () => createMockResponse());
    const provider = new OllamaProvider({ model: 'configured-model', fetchImpl: fetchImpl as unknown as (input: string, init?: { method?: string; headers?: Record<string, string>; body?: string }) => Promise<MockResponseLike> });
    await provider.generate({ prompt: 'hello' });

    const call = fetchImpl.mock.calls[0] as unknown as [string, { method?: string; headers?: Record<string, string>; body?: string }] | undefined;
    expect(call).toBeDefined();
    const init = call?.[1];
    const payload = JSON.parse(init?.body as string);
    expect(payload.model).toBe('configured-model');
  });

  it('uses the configured base URL', async () => {
    const fetchImpl = vi.fn(async () => createMockResponse());
    const provider = new OllamaProvider({ baseUrl: 'http://localhost:11435', fetchImpl: fetchImpl as unknown as (input: string, init?: { method?: string; headers?: Record<string, string>; body?: string }) => Promise<MockResponseLike> });
    await provider.generate({ prompt: 'hello' });

    const call = fetchImpl.mock.calls[0] as unknown as [string, { method?: string; headers?: Record<string, string>; body?: string }] | undefined;
    expect(call?.[0]).toBe('http://localhost:11435/api/generate');
  });
});
