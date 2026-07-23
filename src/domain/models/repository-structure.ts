import type { Confidence } from './confidence.js';
import type { EvidenceRecord } from './evidence.js';

export type RepositoryEntryCategory =
  | 'SOURCE'
  | 'TEST'
  | 'CONFIGURATION'
  | 'MANIFEST'
  | 'DOCUMENTATION'
  | 'BUILD'
  | 'INFRASTRUCTURE'
  | 'GENERATED'
  | 'UNKNOWN';

export interface RepositoryFile {
  path: string;
  relativePath: string;
  name: string;
  extension: string | null;
  category: RepositoryEntryCategory;
  size: number | null;
  evidence: EvidenceRecord[];
  confidence: Confidence;
}

export interface RepositoryDirectory {
  path: string;
  relativePath: string;
  name: string;
  depth: number;
  category: RepositoryEntryCategory;
  evidence: EvidenceRecord[];
  confidence: Confidence;
}

export interface RepositoryStructureStatistics {
  totalFiles: number;
  totalDirectories: number;
  sourceFiles: number;
  testFiles: number;
  configurationFiles: number;
  manifestFiles: number;
  documentationFiles: number;
  buildFiles: number;
  infrastructureFiles: number;
  generatedFiles: number;
  unknownFiles: number;
}

export interface IgnoredPath {
  path: string;
  reason: string;
}

export interface ScanWarning {
  path: string;
  message: string;
  reason: string;
}

export interface RepositoryStructure {
  files: RepositoryFile[];
  directories: RepositoryDirectory[];
  statistics: RepositoryStructureStatistics;
  ignoredPaths: IgnoredPath[];
  scanWarnings: ScanWarning[];
}
