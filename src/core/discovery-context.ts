import fs from 'node:fs';
import path from 'node:path';

export interface DiscoveryContext {
  repositoryPath: string;
  repositoryName: string;
  topLevelFiles: string[];
  topLevelDirectories: string[];
  rootEntries: string[];
}

export function createDiscoveryContext(repositoryPath: string): DiscoveryContext {
  const resolvedPath = path.resolve(repositoryPath);
  const entries = fs.readdirSync(resolvedPath, { withFileTypes: true });

  const topLevelFiles = entries
    .filter((entry) => entry.isFile())
    .map((entry) => entry.name)
    .sort();

  const topLevelDirectories = entries
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();

  return {
    repositoryPath: resolvedPath,
    repositoryName: path.basename(resolvedPath),
    topLevelFiles,
    topLevelDirectories,
    rootEntries: entries.map((entry) => entry.name).sort(),
  };
}
