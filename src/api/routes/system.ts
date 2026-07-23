import type { FastifyInstance } from 'fastify';
import { SystemAnalyzer } from '../../core/system-analyzer.js';
import { SystemHandler } from '../handlers/system-handler.js';

export async function systemRoute(app: FastifyInstance) {
  const handler = new SystemHandler(new SystemAnalyzer());

  app.post('/api/v1/system/analyze', async (request, reply) => {
    return handler.analyze(request, reply);
  });
}
