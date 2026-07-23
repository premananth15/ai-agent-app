import path from 'node:path';
import { createConfidence } from '../../domain/models/confidence.js';
import { createEvidence } from '../../domain/models/evidence.js';
import type { RepositoryFile, RepositoryEntryCategory } from '../../domain/models/repository-structure.js';
import { BUILD_NAMES, CONFIGURATION_EXTENSIONS, DOCUMENTATION_NAMES, INFRASTRUCTURE_NAMES, MANIFEST_NAMES, SOURCE_EXTENSIONS } from './classification-rules.js';

export function classifyFile(filePath: string, relativePath: string, size: number | null): RepositoryFile {
  const normalizedRelativePath = relativePath.replace(/\\/g, '/');
  const parts = normalizedRelativePath.split('/').filter(Boolean);
  const name = path.basename(normalizedRelativePath);
  const extension = path.extname(name) || null;
  const lowerName = name.toLowerCase();

  const evidence = [];
  let category: RepositoryEntryCategory = 'UNKNOWN';
  let confidence = createConfidence('low', 0.2, 'No strong classification signal found.');

  if (parts.some((part) => part.toLowerCase().includes('generated'))) {
    category = 'GENERATED';
    confidence = createConfidence('medium', 0.7, 'Path contains a generated-related segment.');
    evidence.push(createEvidence('path-pattern', 'Path contains a generated-related segment.'));
  } else if (name.includes('.generated.') || name.endsWith('.g.cs')) {
    category = 'GENERATED';
    confidence = createConfidence('high', 0.9, 'Filename matches a generated-file convention.');
    evidence.push(createEvidence('filename-pattern', 'Filename matches a generated-file convention.'));
  } else if (MANIFEST_NAMES.has(name)) {
    category = 'MANIFEST';
    confidence = createConfidence('high', 0.95, 'Filename matches a known manifest name.');
    evidence.push(createEvidence('filename-pattern', 'Filename matches a known manifest name.'));
  } else if (parts.some((part) => INFRASTRUCTURE_NAMES.has(part.toLowerCase())) || lowerName === 'docker-compose.yml' || lowerName === 'docker-compose.yaml') {
    category = 'INFRASTRUCTURE';
    confidence = createConfidence('high', 0.92, 'Path or filename matches an infrastructure convention.');
    evidence.push(createEvidence('path-pattern', 'Path or filename matches an infrastructure convention.'));
  } else if (name.includes('.test.') || name.includes('.spec.') || name.endsWith('_test.go') || name.endsWith('_test.py') || name.endsWith('_test.rb') || name.endsWith('_test.php') || name.startsWith('test_') || name.startsWith('spec_')) {
    category = 'TEST';
    confidence = createConfidence('high', 0.95, 'Filename matches a test-file convention.');
    evidence.push(createEvidence('filename-pattern', 'Filename matches a test-file convention.'));
  } else if (BUILD_NAMES.has(name)) {
    category = 'BUILD';
    confidence = createConfidence('high', 0.95, 'Filename matches a known build definition.');
    evidence.push(createEvidence('filename-pattern', 'Filename matches a known build definition.'));
  } else if (DOCUMENTATION_NAMES.has(name) || ['.md', '.rst', '.txt'].includes(extension ?? '')) {
    category = 'DOCUMENTATION';
    confidence = createConfidence('high', 0.9, 'Filename or extension matches a documentation convention.');
    evidence.push(createEvidence('filename-pattern', 'Filename or extension matches a documentation convention.'));
  } else if (extension && CONFIGURATION_EXTENSIONS.has(extension)) {
    category = 'CONFIGURATION';
    confidence = createConfidence('medium', 0.8, 'File extension is commonly associated with configuration files.');
    evidence.push(createEvidence('extension', 'File extension is commonly associated with configuration files.'));
  } else if (extension && SOURCE_EXTENSIONS.has(extension)) {
    category = 'SOURCE';
    confidence = createConfidence('high', 0.9, 'File extension is a recognized source-file extension.');
    evidence.push(createEvidence('extension', 'File extension is a recognized source-file extension.'));
  } else {
    category = 'UNKNOWN';
    confidence = createConfidence('low', 0.25, 'File did not match any strong classification rule.');
    evidence.push(createEvidence('path-pattern', 'File did not match any strong classification rule.'));
  }

  return {
    path: filePath,
    relativePath: normalizedRelativePath,
    name,
    extension,
    category,
    size,
    evidence,
    confidence,
  };
}
