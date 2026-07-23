import type { LLMResponse, LLMResponseMetadata } from './llm-provider.js';

export function createLLMResponse(
  text: string,
  model: string,
  provider: string,
  metadata: Partial<LLMResponseMetadata> = {},
): LLMResponse {
  return {
    text,
    model,
    provider,
    metadata: {
      provider,
      model,
      ...metadata,
    },
  };
}
