import path from 'node:path';
import fs from 'node:fs';
import { createEvidence } from '../../domain/models/evidence.js';
import { createConfidence } from '../../domain/models/confidence.js';
import type { DiscoveryContext } from '../../core/discovery-context.js';
import type { TechnologyDetector } from './detector.interface.js';

const frameworkMap: Array<{ name: string; dependencyNames: string[] }> = [
  { name: 'Fastify', dependencyNames: ['fastify'] },
  { name: 'Express', dependencyNames: ['express'] },
  { name: 'NestJS', dependencyNames: ['@nestjs/core'] },
  { name: 'React', dependencyNames: ['react'] },
  { name: 'Next.js', dependencyNames: ['next'] },
];

export class FrameworkDetector implements TechnologyDetector {
  id = 'framework-detector';
  priority = 30;

  detect(context: DiscoveryContext) {
    const packageJsonPath = path.join(context.repositoryPath, 'package.json');
    if (!context.topLevelFiles.includes('package.json') || !fs.existsSync(packageJsonPath)) {
      return [];
    }

    const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8')) as {
      dependencies?: Record<string, string>;
      devDependencies?: Record<string, string>;
    };

    const allDependencies = {
      ...(packageJson.dependencies ?? {}),
      ...(packageJson.devDependencies ?? {}),
    };

    return frameworkMap
      .filter((framework) => framework.dependencyNames.some((name) => name in allDependencies))
      .map((framework) => ({
        factType: 'framework',
        value: framework.name,
        evidence: [
          createEvidence(
            `file:${packageJsonPath}`,
            `Detected dependency ${framework.dependencyNames[0]} in package.json`,
          ),
        ],
        confidence: createConfidence('high', 0.92, 'Framework dependency explicitly present in package.json.'),
      }));
  }
}
