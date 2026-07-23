import Fastify from 'fastify';
import { healthRoute } from '../api/routes/health.js';
import { discoveryRoute } from '../api/routes/discovery.js';
import { systemRoute } from '../api/routes/system.js';
import { aiRoute } from '../api/routes/ai.js';
import { questionRoute } from '../api/routes/question.js';
import { logger } from '../logging/logger.js';
import { AIHandler } from '../api/handlers/ai-handler.js';
import { QuestionHandler } from '../api/handlers/question-handler.js';
import { SystemExplanationService } from '../ai/system-explanation-service.js';
import { SystemQuestionService } from '../ai/system-question-service.js';
import type { LLMProvider } from '../ai/llm-provider.js';

export interface AppOptions {
  llmProvider?: LLMProvider;
}

export async function buildApp(options: AppOptions = {}) {
  const app = Fastify({ logger: false });
  const aiHandler = new AIHandler(options.llmProvider ? new SystemExplanationService(options.llmProvider) : undefined);
  const questionHandler = new QuestionHandler(options.llmProvider ? new SystemQuestionService(options.llmProvider) : undefined);

  app.register(healthRoute);
  app.register(discoveryRoute);
  app.register(systemRoute);
  app.register((instance) => aiRoute(instance, aiHandler));
  app.register((instance) => questionRoute(instance, questionHandler));

  app.setErrorHandler((error, request, reply) => {
    logger.error({ err: error, request: request.url }, 'Unhandled error');
    reply.status(500).send({
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'An unexpected error occurred.',
      },
    });
  });

  return app;
}
