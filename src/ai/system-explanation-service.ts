import { PromptBuilder } from './prompt-builder.js';
import type { LLMProvider } from './llm-provider.js';
import type { AIContext } from '../domain/models/ai-context.js';

export interface SystemExplanationResult {
  answer: string;
  provider: string;
  model: string;
  confidence?: string | null;
  evidenceReferences?: string[];
  warnings?: string[];
}

export class SystemExplanationService {
  constructor(
    private readonly llmProvider: LLMProvider,
    private readonly promptBuilder: PromptBuilder = new PromptBuilder(),
  ) {}

  async explain(question: string, context: AIContext): Promise<SystemExplanationResult> {
    if (!question.trim()) {
      throw new Error('Question must not be empty.');
    }

    const prompt = this.buildPrompt(question, context);
    const response = await this.llmProvider.generate({
      prompt,
      systemInstruction: this.buildSystemInstruction(),
      temperature: 0.2,
    });

    return this.normalizeResponse(response, context);
  }

  private buildPrompt(question: string, context: AIContext): string {
    return [
      'User question:',
      question,
      '',
      'AIContext:',
      this.promptBuilder.build(context),
    ].join('\n');
  }

  private buildSystemInstruction(): string {
    return [
      'You are explaining a software system from the supplied AIContext.',
      'Answer only from the supplied AIContext.',
      'Never invent repositories, components, dependencies, or relationships.',
      'Clearly distinguish facts from inference.',
      'Mention when information is unavailable.',
      'Reference evidence when making important claims.',
      'Mention confidence or uncertainty when appropriate.',
    ].join(' ');
  }

  private normalizeResponse(response: Awaited<ReturnType<LLMProvider['generate']>>, context: AIContext): SystemExplanationResult {
    const evidenceReferences = context.evidence.map((evidence) => `${evidence.source}: ${evidence.detail}`);
    const warnings = this.extractWarnings(response.text);

    return {
      answer: response.text,
      provider: response.provider,
      model: response.model,
      confidence: response.metadata?.finishReason ? 'medium' : null,
      evidenceReferences,
      warnings,
    };
  }

  private extractWarnings(text: string): string[] {
    const lower = text.toLowerCase();
    if (lower.includes('uncertain') || lower.includes('not sure') || lower.includes('unknown')) {
      return ['The response includes uncertainty.'];
    }

    return [];
  }
}
