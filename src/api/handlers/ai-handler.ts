import type { FastifyReply, FastifyRequest } from 'fastify';
import { AIContextBuilder } from '../../core/ai-context-builder.js';
import { SystemAnalyzer } from '../../core/system-analyzer.js';
import { OllamaProvider } from '../../ai/ollama-provider.js';
import { SystemExplanationService } from '../../ai/system-explanation-service.js';
import { explainSystemSchema } from '../schemas/ai.js';

export class AIHandler {
  constructor(
    private readonly explanationService: SystemExplanationService = new SystemExplanationService(new OllamaProvider()),
    private readonly systemAnalyzer: SystemAnalyzer = new SystemAnalyzer(),
    private readonly aiContextBuilder: AIContextBuilder = new AIContextBuilder(),
  ) {}

  async explain(request: FastifyRequest, reply: FastifyReply) {
    try {
      const parsed = explainSystemSchema.parse(request.body);
      const systemModel = this.systemAnalyzer.analyzeSystem({
        systemName: parsed.system.systemName,
        repositories: parsed.system.repositories,
      });
      const aiContext = this.aiContextBuilder.build(systemModel);
      const result = await this.explanationService.explain(parsed.question, aiContext);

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
