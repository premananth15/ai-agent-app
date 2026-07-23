import path from 'node:path';
import { createEvidence } from '../../domain/models/evidence.js';
import { createConfidence } from '../../domain/models/confidence.js';
import type { DiscoveryContext } from '../../core/discovery-context.js';
import type { TechnologyDetector } from './detector.interface.js';

const manifestFiles = [
  'package.json',
  'requirements.txt',
  'pyproject.toml',
  'pom.xml',
  'build.gradle',
  'build.gradle.kts',
  'go.mod',
  'Cargo.toml',
];

export class ManifestDetector implements TechnologyDetector {
  id = 'manifest-detector';
  priority = 10;

  detect(context: DiscoveryContext) {
    return context.topLevelFiles
      .filter((file) => manifestFiles.includes(file) || file.endsWith('.csproj'))
      .map((file) => ({
        factType: 'manifest',
        value: file,
        evidence: [
          createEvidence(
            `file:${path.join(context.repositoryPath, file)}`,
            `Root-level manifest file detected: ${file}`,
          ),
        ],
        confidence: createConfidence('high', 0.95, 'Explicit manifest file present at repository root.'),
      }));
  }
}
