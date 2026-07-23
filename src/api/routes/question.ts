import type { FastifyInstance } from 'fastify';
import { QuestionHandler } from '../handlers/question-handler.js';

export async function questionRoute(app: FastifyInstance, handler?: QuestionHandler) {
  const routeHandler = handler ?? new QuestionHandler();

  app.post('/api/v1/ai/question', async (request, reply) => {
    return routeHandler.ask(request, reply);
  });
}
