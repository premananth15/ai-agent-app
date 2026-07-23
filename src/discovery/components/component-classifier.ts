import { createConfidence } from '../../domain/models/confidence.js';
import { createEvidence } from '../../domain/models/evidence.js';
import type { UniversalComponent, UniversalComponentType } from '../../domain/models/universal-component.js';
import { COMPONENT_RULES } from './component-rules.js';

export interface ComponentCandidate {
  filePath: string;
  relativePath: string;
  fileName: string;
  extension: string | null;
  technology: string | null;
}

export function classifyComponent(candidate: ComponentCandidate): UniversalComponent {
  const normalizedPath = candidate.relativePath.replace(/\\/g, '/');
  const name = candidate.fileName.replace(/\.[^/.]+$/, '');
  const normalizedSegments = normalizedPath.split('/').filter(Boolean);

  let bestRule: (typeof COMPONENT_RULES)[number] | null = null;
  for (const rule of COMPONENT_RULES) {
    if (rule.pattern.test(normalizedPath)) {
      bestRule = rule;
      break;
    }
  }

  let type: UniversalComponentType = 'UNKNOWN';
  let confidence = createConfidence('low', 0.25, 'No strong structural evidence for a meaningful component.');
  const evidence = [];

  if (bestRule) {
    type = bestRule.type;
    confidence = createConfidence(
      bestRule.confidence,
      bestRule.confidence === 'high' ? 0.9 : 0.75,
      bestRule.detail,
    );
    evidence.push(createEvidence('path-pattern', bestRule.detail));
  }

  if (candidate.fileName.toLowerCase().endsWith('controller') || candidate.fileName.toLowerCase().endsWith('controller.cs')) {
    type = 'API_CONTROLLER';
    confidence = createConfidence('high', 0.95, 'Filename suggests a controller-like component.');
    evidence.push(createEvidence('filename-pattern', 'Filename suggests a controller-like component.'));
  } else if (candidate.fileName.toLowerCase().endsWith('service') || candidate.fileName.toLowerCase().endsWith('service.py')) {
    type = 'SERVICE';
    confidence = createConfidence('medium', 0.8, 'Filename suggests a service-like component.');
    evidence.push(createEvidence('filename-pattern', 'Filename suggests a service-like component.'));
  } else if (normalizedSegments.includes('tests') || normalizedSegments.includes('test')) {
    type = 'TEST';
    confidence = createConfidence('high', 0.9, 'The component resides in a test path.');
    evidence.push(createEvidence('path-pattern', 'The component resides in a test path.'));
  } else if (normalizedSegments.includes('config') || normalizedSegments.includes('configs')) {
    type = 'CONFIGURATION';
    confidence = createConfidence('medium', 0.8, 'The component resides in a configuration path.');
    evidence.push(createEvidence('path-pattern', 'The component resides in a configuration path.'));
  }

  const technology = candidate.technology ?? inferTechnology(candidate.extension, normalizedPath);
  const id = createComponentId(normalizedPath, type);

  return {
    id,
    name,
    type,
    path: candidate.filePath,
    relativePath: normalizedPath,
    technology,
    evidence,
    confidence,
  };
}

function inferTechnology(extension: string | null, normalizedPath: string): string | null {
  if (extension === '.ts' || extension === '.tsx' || extension === '.js' || extension === '.jsx') {
    return 'TypeScript/JavaScript';
  }
  if (extension === '.py') {
    return 'Python';
  }
  if (extension === '.java') {
    return 'Java';
  }
  if (extension === '.kt' || extension === '.kts') {
    return 'Kotlin';
  }
  if (extension === '.cs') {
    return 'C#';
  }
  if (extension === '.go') {
    return 'Go';
  }
  if (extension === '.rs') {
    return 'Rust';
  }
  if (extension === '.rb') {
    return 'Ruby';
  }
  if (extension === '.php') {
    return 'PHP';
  }
  if (normalizedPath.includes('docker-compose') || normalizedPath.includes('terraform') || normalizedPath.includes('k8s')) {
    return 'Infrastructure';
  }
  return null;
}

function createComponentId(relativePath: string, type: UniversalComponentType): string {
  return `${type.toLowerCase()}:${relativePath.replace(/[^a-zA-Z0-9]/g, '-')}`;
}
