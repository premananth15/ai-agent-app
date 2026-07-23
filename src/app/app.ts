import Fastify from 'fastify';
import { healthRoute } from '../api/routes/health.js';
import { discoveryRoute } from '../api/routes/discovery.js';
import { systemRoute } from '../api/routes/system.js';
import { aiRoute } from '../api/routes/ai.js';
import { logger } from '../logging/logger.js';
import { AIHandler } from '../api/handlers/ai-handler.js';
import { SystemExplanationService } from '../ai/system-explanation-service.js';
import type { LLMProvider } from '../ai/llm-provider.js';

export interface AppOptions {
  llmProvider?: LLMProvider;
}

export async function buildApp(options: AppOptions = {}) {
  const app = Fastify({ logger: false });
  const aiHandler = new AIHandler(options.llmProvider ? new SystemExplanationService(options.llmProvider) : undefined);

  app.register(healthRoute);
  app.register(discoveryRoute);
  app.register(systemRoute);
  app.register((instance) => aiRoute(instance, aiHandler));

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
