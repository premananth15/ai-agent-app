import { DiscoveryEngine } from '../../core/discovery-engine.js';
import { InvalidPathError, RepositoryNotFoundError, PathNotDirectoryError, DiscoveryFailedError } from '../../domain/errors.js';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { analyzeRepositorySchema } from '../schemas/discovery.js';

export class DiscoveryHandler {
  constructor(private readonly discoveryEngine: DiscoveryEngine) {}

  async analyze(request: FastifyRequest, reply: FastifyReply) {
    try {
      const parsed = analyzeRepositorySchema.parse(request.body);
      const result = this.discoveryEngine.analyzeRepository(parsed.repositoryPath);
      return reply.send(result);
    } catch (error) {
      if (error instanceof InvalidPathError || error instanceof RepositoryNotFoundError || error instanceof PathNotDirectoryError || error instanceof DiscoveryFailedError) {
        return reply.status(400).send({
          error: {
            code: error.code,
            message: error.message,
          },
        });
      }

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
