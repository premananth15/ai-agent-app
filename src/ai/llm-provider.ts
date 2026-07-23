export interface LLMRequest {
  prompt: string;
  model?: string;
  systemInstruction?: string;
  temperature?: number;
  stream?: boolean;
  structured?: boolean;
}

export interface LLMResponseMetadata {
  provider: string;
  model: string;
  durationMs?: number;
  finishReason?: string;
  requestId?: string;
}

export interface LLMResponse {
  text: string;
  model: string;
  provider: string;
  metadata: LLMResponseMetadata;
}

export interface LLMProvider {
  generate(request: LLMRequest): Promise<LLMResponse>;
  getProviderName(): string;
}
