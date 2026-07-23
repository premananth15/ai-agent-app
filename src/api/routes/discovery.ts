import type { FastifyInstance } from 'fastify';
import { DiscoveryEngine } from '../../core/discovery-engine.js';
import { DiscoveryHandler } from '../handlers/discovery-handler.js';

export async function discoveryRoute(app: FastifyInstance) {
  const handler = new DiscoveryHandler(new DiscoveryEngine());

  app.post('/api/v1/discovery/analyze', async (request, reply) => {
    return handler.analyze(request, reply);
  });
}
