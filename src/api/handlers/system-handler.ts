import type { FastifyReply, FastifyRequest } from 'fastify';
import { SystemAnalyzer } from '../../core/system-analyzer.js';
import { analyzeSystemSchema } from '../schemas/system.js';

export class SystemHandler {
  constructor(private readonly systemAnalyzer: SystemAnalyzer) {}

  async analyze(request: FastifyRequest, reply: FastifyReply) {
    try {
      const parsed = analyzeSystemSchema.parse(request.body);
      const result = this.systemAnalyzer.analyzeSystem({
        systemName: parsed.systemName ?? 'unnamed-system',
        repositories: parsed.repositories,
      });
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
