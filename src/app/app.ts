import Fastify from 'fastify';
import { healthRoute } from '../api/routes/health.js';
import { discoveryRoute } from '../api/routes/discovery.js';
import { systemRoute } from '../api/routes/system.js';
import { logger } from '../logging/logger.js';

export async function buildApp() {
  const app = Fastify({ logger: false });

  app.register(healthRoute);
  app.register(discoveryRoute);
  app.register(systemRoute);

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
