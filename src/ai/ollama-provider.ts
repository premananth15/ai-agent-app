import { createLLMResponse } from './llm-response.js';
import type { LLMProvider, LLMRequest, LLMResponse } from './llm-provider.js';

interface FetchResponseLike {
  ok: boolean;
  status?: number;
  json: () => Promise<unknown>;
}

type FetchLike = (input: string, init?: { method?: string; headers?: Record<string, string>; body?: string }) => Promise<FetchResponseLike>;

export interface OllamaProviderConfig {
  baseUrl?: string;
  model?: string;
  fetchImpl?: FetchLike;
}

export class OllamaProvider implements LLMProvider {
  constructor(private readonly config: OllamaProviderConfig = {}) {}

  async generate(request: LLMRequest): Promise<LLMResponse> {
    const baseUrl = (this.config.baseUrl ?? process.env.OLLAMA_BASE_URL ?? 'http://localhost:11434').replace(/\/$/, '');
    const model = request.model ?? this.config.model ?? process.env.OLLAMA_MODEL ?? 'llama3';

    const payload = {
      model,
      prompt: request.prompt,
      stream: false,
      options: {
        temperature: request.temperature ?? 0.2,
      },
    };

    if (request.systemInstruction) {
      Object.assign(payload, { system: request.systemInstruction });
    }

    const fetchImpl = this.config.fetchImpl ?? globalThis.fetch;
    if (!fetchImpl) {
      throw new Error('No fetch implementation available.');
    }

    try {
      const response = await fetchImpl(`${baseUrl}/api/generate`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`Ollama request failed with status ${response.status}`);
      }

      const data = (await response.json()) as { response?: string; done?: boolean; model?: string };
      const normalizedModel = data.model ?? model;
      return createLLMResponse(data.response ?? '', normalizedModel, this.getProviderName(), {
        model: normalizedModel,
        finishReason: data.done ? 'stop' : 'unknown',
      });
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`Ollama provider failed: ${error.message}`);
      }
      throw new Error('Ollama provider failed with an unknown error.');
    }
  }

  getProviderName(): string {
    return 'ollama';
  }
}
