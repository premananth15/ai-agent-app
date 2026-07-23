import fs from 'node:fs';
import path from 'node:path';
import type { IgnoredPath, RepositoryDirectory, RepositoryFile, RepositoryStructure, RepositoryStructureStatistics, ScanWarning } from '../../domain/models/repository-structure.js';
import { classifyDirectory } from '../classification/directory-classifier.js';
import { classifyFile } from '../classification/file-classifier.js';
import { IGNORE_DIRECTORIES } from '../classification/classification-rules.js';

export class RepositoryScanner {
  scanRepository(repositoryPath: string): RepositoryStructure {
    const files: RepositoryFile[] = [];
    const directories: RepositoryDirectory[] = [];
    const ignoredPaths: IgnoredPath[] = [];
    const scanWarnings: ScanWarning[] = [];

    this.walkDirectory(repositoryPath, '', 0, files, directories, ignoredPaths, scanWarnings);

    const statistics = this.createStatistics(files);

    return {
      files,
      directories,
      statistics,
      ignoredPaths,
      scanWarnings,
    };
  }

  private walkDirectory(
    absoluteRoot: string,
    relativeRoot: string,
    depth: number,
    files: RepositoryFile[],
    directories: RepositoryDirectory[],
    ignoredPaths: IgnoredPath[],
    scanWarnings: ScanWarning[],
  ) {
    let entries: fs.Dirent[];
    try {
      entries = fs.readdirSync(path.join(absoluteRoot, relativeRoot), { withFileTypes: true });
    } catch (error) {
      scanWarnings.push({
        path: relativeRoot || '.',
        message: 'Directory could not be read.',
        reason: this.errorToReason(error),
      });
      return;
    }

    const directoryRelativePath = relativeRoot === '' ? '.' : relativeRoot;
    const directoryAbsolutePath = path.join(absoluteRoot, relativeRoot);
    if (relativeRoot !== '') {
      directories.push(
        classifyDirectory(directoryAbsolutePath, directoryRelativePath, depth),
      );
    }

    for (const entry of entries) {
      const entryRelativePath = relativeRoot === '' ? entry.name : path.posix.join(relativeRoot, entry.name);
      const entryAbsolutePath = path.join(absoluteRoot, entryRelativePath);

      if (entry.isSymbolicLink()) {
        scanWarnings.push({
          path: entryRelativePath,
          message: 'Symbolic link skipped to avoid leaving the repository boundary.',
          reason: 'SYMBOLIC_LINK',
        });
        continue;
      }

      const normalizedEntryPath = entryRelativePath.replace(/\\/g, '/');
      const segments = normalizedEntryPath.split('/').filter(Boolean);
      const shouldIgnore = segments.some((segment) => IGNORE_DIRECTORIES.has(segment));

      if (entry.isDirectory()) {
        if (shouldIgnore) {
          ignoredPaths.push({
            path: normalizedEntryPath,
            reason: 'dependency or generated directory',
          });
          continue;
        }

        this.walkDirectory(absoluteRoot, entryRelativePath, depth + 1, files, directories, ignoredPaths, scanWarnings);
        continue;
      }

      if (entry.isFile()) {
        if (shouldIgnore) {
          ignoredPaths.push({
            path: normalizedEntryPath,
            reason: 'dependency or generated file',
          });
          continue;
        }

        const stats = fs.statSync(entryAbsolutePath);
        const file = classifyFile(entryAbsolutePath, normalizedEntryPath, stats.size);
        files.push(file);
      }
    }
  }

  private createStatistics(files: RepositoryFile[]): RepositoryStructureStatistics {
    return {
      totalFiles: files.length,
      totalDirectories: 0,
      sourceFiles: files.filter((file) => file.category === 'SOURCE').length,
      testFiles: files.filter((file) => file.category === 'TEST').length,
      configurationFiles: files.filter((file) => file.category === 'CONFIGURATION').length,
      manifestFiles: files.filter((file) => file.category === 'MANIFEST').length,
      documentationFiles: files.filter((file) => file.category === 'DOCUMENTATION').length,
      buildFiles: files.filter((file) => file.category === 'BUILD').length,
      infrastructureFiles: files.filter((file) => file.category === 'INFRASTRUCTURE').length,
      generatedFiles: files.filter((file) => file.category === 'GENERATED').length,
      unknownFiles: files.filter((file) => file.category === 'UNKNOWN').length,
    };
  }

  private errorToReason(error: unknown): string {
    if (error instanceof Error && 'code' in error) {
      return String((error as { code?: string }).code ?? 'UNKNOWN_ERROR');
    }
    return 'UNKNOWN_ERROR';
  }
}
