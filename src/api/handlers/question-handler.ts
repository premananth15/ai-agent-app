import type { FastifyReply, FastifyRequest } from 'fastify';
import { AIContextBuilder } from '../../core/ai-context-builder.js';
import { SystemAnalyzer } from '../../core/system-analyzer.js';
import { OllamaProvider } from '../../ai/ollama-provider.js';
import { SystemQuestionService } from '../../ai/system-question-service.js';
import { askQuestionSchema } from '../schemas/question.js';
import type { LLMProvider } from '../../ai/llm-provider.js';

export class QuestionHandler {
  constructor(
    questionService?: SystemQuestionService,
    private readonly systemAnalyzer: SystemAnalyzer = new SystemAnalyzer(),
    private readonly aiContextBuilder: AIContextBuilder = new AIContextBuilder(),
    private readonly llmProvider?: LLMProvider,
  ) {
    this.questionService = questionService ?? new SystemQuestionService(this.llmProvider ?? new OllamaProvider());
  }

  private readonly questionService: SystemQuestionService;

  async ask(request: FastifyRequest, reply: FastifyReply) {
    try {
      const parsed = askQuestionSchema.parse(request.body);
      const systemModel = this.systemAnalyzer.analyzeSystem({
        systemName: parsed.system.systemName,
        repositories: parsed.system.repositories,
      });
      const aiContext = this.aiContextBuilder.build(systemModel);
      const result = await this.questionService.answer(parsed.question, aiContext);

      return reply.send(result);
    } catch (error) {
      if (error instanceof Error) {
        return reply.status(400).send({
          error: {
            code: 'INVALID_REQUEST',
            message: error.message,
          },
        });
      }

      return reply.status(500).send({
        error: {
          code: 'UNKNOWN_ERROR',
          message: 'An unknown error occurred.',
        },
      });
    }
  }
}
