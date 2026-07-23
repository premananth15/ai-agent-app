import type { FastifyInstance } from 'fastify';
import { AIHandler } from '../handlers/ai-handler.js';

export async function aiRoute(app: FastifyInstance, handler?: AIHandler) {
  const routeHandler = handler ?? new AIHandler();

  app.post('/api/v1/ai/explain', async (request, reply) => {
    return routeHandler.explain(request, reply);
  });
}
