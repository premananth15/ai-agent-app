import { createConfidence } from '../../domain/models/confidence.js';
import { createEvidence } from '../../domain/models/evidence.js';
import type { RepositoryDirectory, RepositoryEntryCategory } from '../../domain/models/repository-structure.js';
import { BUILD_DIRECTORY_NAMES, CONFIGURATION_DIRECTORY_NAMES, DOCUMENTATION_DIRECTORY_NAMES, INFRASTRUCTURE_DIRECTORY_NAMES, SOURCE_DIRECTORY_NAMES, TEST_DIRECTORY_NAMES } from './classification-rules.js';

export function classifyDirectory(directoryPath: string, relativePath: string, depth: number): RepositoryDirectory {
  const normalizedRelativePath = relativePath.replace(/\\/g, '/');
  const parts = normalizedRelativePath.split('/').filter(Boolean);
  const name = parts[parts.length - 1] ?? '';
  const lowerName = name.toLowerCase();

  let category: RepositoryEntryCategory = 'UNKNOWN';
  let confidence = createConfidence('low', 0.2, 'No strong directory-classification signal found.');
  const evidence = [];

  if (TEST_DIRECTORY_NAMES.has(lowerName)) {
    category = 'TEST';
    confidence = createConfidence('high', 0.95, 'Directory name matches a conventional test-directory pattern.');
    evidence.push(createEvidence('directory-name', 'Directory name matches a conventional test-directory pattern.'));
  } else if (SOURCE_DIRECTORY_NAMES.has(lowerName)) {
    category = 'SOURCE';
    confidence = createConfidence('high', 0.9, 'Directory name matches a conventional source-directory pattern.');
    evidence.push(createEvidence('directory-name', 'Directory name matches a conventional source-directory pattern.'));
  } else if (CONFIGURATION_DIRECTORY_NAMES.has(lowerName)) {
    category = 'CONFIGURATION';
    confidence = createConfidence('medium', 0.8, 'Directory name matches a configuration-directory convention.');
    evidence.push(createEvidence('directory-name', 'Directory name matches a configuration-directory convention.'));
  } else if (DOCUMENTATION_DIRECTORY_NAMES.has(lowerName)) {
    category = 'DOCUMENTATION';
    confidence = createConfidence('medium', 0.75, 'Directory name matches a documentation-directory convention.');
    evidence.push(createEvidence('directory-name', 'Directory name matches a documentation-directory convention.'));
  } else if (INFRASTRUCTURE_DIRECTORY_NAMES.has(lowerName)) {
    category = 'INFRASTRUCTURE';
    confidence = createConfidence('high', 0.92, 'Directory name matches a known infrastructure-directory convention.');
    evidence.push(createEvidence('directory-name', 'Directory name matches a known infrastructure-directory convention.'));
  } else if (BUILD_DIRECTORY_NAMES.has(lowerName)) {
    category = 'BUILD';
    confidence = createConfidence('high', 0.9, 'Directory name matches a known build or output directory.');
    evidence.push(createEvidence('directory-name', 'Directory name matches a known build or output directory.'));
  } else {
    category = 'UNKNOWN';
    confidence = createConfidence('low', 0.25, 'Directory name did not match any strong classification rule.');
    evidence.push(createEvidence('directory-name', 'Directory name did not match any strong classification rule.'));
  }

  return {
    path: directoryPath,
    relativePath: normalizedRelativePath,
    name,
    depth,
    category,
    evidence,
    confidence,
  };
}
