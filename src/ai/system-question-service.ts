import { QuestionPromptBuilder } from './question-prompt-builder.js';
import type { LLMProvider } from './llm-provider.js';
import type { AIContext } from '../domain/models/ai-context.js';
import type { AIAnswer } from '../domain/models/ai-answer.js';

export class SystemQuestionService {
  constructor(
    private readonly llmProvider: LLMProvider,
    private readonly promptBuilder: QuestionPromptBuilder = new QuestionPromptBuilder(),
  ) {}

  async answer(question: string, context: AIContext): Promise<AIAnswer> {
    if (!question.trim()) {
      throw new Error('Question must not be empty.');
    }

    const prompt = this.promptBuilder.build(question, context);
    const response = await this.llmProvider.generate({
      prompt,
      systemInstruction: this.buildSystemInstruction(),
      temperature: 0.1,
    });

    return this.normalizeResponse(response, context);
  }

  private buildSystemInstruction(): string {
    return [
      'You are answering a question about a software system from the provided context.',
      'The provided context is the source of truth.',
      'Do not invent repositories, components, relationships, technologies, or dependencies.',
      'If the answer cannot be determined from the context, explicitly say so.',
      'Distinguish between confirmed facts and inferred conclusions.',
      'Use evidence references when possible.',
      'Mention uncertainty when confidence is low.',
    ].join(' ');
  }

  private normalizeResponse(response: Awaited<ReturnType<LLMProvider['generate']>>, context: AIContext): AIAnswer {
    const evidenceReferences = context.evidence.map((evidence) => `${evidence.source}: ${evidence.detail}`);
    const lower = response.text.toLowerCase();
    const warnings = lower.includes('insufficient') || lower.includes('uncertain') || lower.includes('unknown')
      ? ['The response indicates insufficient or uncertain evidence.']
      : [];

    const confidence: AIAnswer['confidence'] = lower.includes('insufficient') || lower.includes('cannot determine') || lower.includes('unknown')
      ? 'low'
      : context.components.length > 0 || context.relationships.length > 0 || context.crossRepositoryRelationships.length > 0
        ? 'medium'
        : 'high';

    return {
      answer: response.text,
      provider: response.provider,
      model: response.model,
      confidence,
      evidenceReferences,
      warnings,
      basis: this.classifyBasis(response.text),
    };
  }

  private classifyBasis(text: string): AIAnswer['basis'] {
    const lower = text.toLowerCase();
    if (lower.includes('insufficient') || lower.includes('cannot determine') || lower.includes('unknown')) {
      return 'insufficient-evidence';
    }

    if (lower.includes('likely') || lower.includes('appears')) {
      return 'inference';
    }

    return 'direct-evidence';
  }
}
