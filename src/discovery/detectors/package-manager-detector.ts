import path from 'node:path';
import { createEvidence } from '../../domain/models/evidence.js';
import { createConfidence } from '../../domain/models/confidence.js';
import type { DiscoveryContext } from '../../core/discovery-context.js';
import type { TechnologyDetector } from './detector.interface.js';

export class PackageManagerDetector implements TechnologyDetector {
  id = 'package-manager-detector';
  priority = 40;

  detect(context: DiscoveryContext) {
    const lockfileMap = [
      { file: 'package-lock.json', name: 'npm' },
      { file: 'yarn.lock', name: 'Yarn' },
      { file: 'pnpm-lock.yaml', name: 'pnpm' },
      { file: 'bun.lock', name: 'Bun' },
      { file: 'bun.lockb', name: 'Bun' },
    ];

    return lockfileMap
      .filter(({ file }) => context.topLevelFiles.includes(file))
      .map(({ file, name }) => ({
        factType: 'packageManager',
        value: name,
        evidence: [
          createEvidence(
            `file:${path.join(context.repositoryPath, file)}`,
            `${file} detected at repository root.`,
          ),
        ],
        confidence: createConfidence('high', 0.96, 'Explicit lockfile present for the package manager.'),
      }));
  }
}
