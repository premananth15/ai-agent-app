import fs from 'node:fs';
import path from 'node:path';

export class DependencyResolver {
  resolveInternalTarget(basePath: string, reference: string, repositoryRoot: string): string | null {
    const cleanReference = reference.replace(/^['"`]+|['"`]+$/g, '').replace(/;$/, '').trim();
    if (!cleanReference || cleanReference.startsWith('http')) {
      return null;
    }

    const baseDirectory = path.dirname(basePath);
    const moduleLikeReference = cleanReference.replace(/\./g, '/');
    const packageLikeReference = cleanReference.split('.').pop() ?? cleanReference;
    const candidateRoots = [
      path.resolve(baseDirectory, cleanReference),
      path.resolve(baseDirectory, moduleLikeReference),
      path.resolve(baseDirectory, packageLikeReference),
      path.resolve(repositoryRoot, cleanReference),
      path.resolve(repositoryRoot, moduleLikeReference),
      path.resolve(repositoryRoot, packageLikeReference),
    ];

    const candidateSuffixes = [
      '',
      '.ts',
      '.tsx',
      '.js',
      '.jsx',
      '.py',
      '.java',
      '.cs',
      '.go',
      '.rs',
      '.rb',
      '.php',
      '/index.ts',
      '/index.tsx',
      '/index.js',
      '/index.jsx',
      '/index.py',
      '/index.java',
      '/index.cs',
      '/index.go',
      '/index.rs',
      '/index.rb',
      '/index.php',
    ];

    for (const candidateRoot of candidateRoots) {
      for (const suffix of candidateSuffixes) {
        const candidatePath = `${candidateRoot}${suffix}`;
        if (candidatePath.startsWith(repositoryRoot) && fs.existsSync(candidatePath) && fs.statSync(candidatePath).isFile()) {
          return candidatePath;
        }
      }
    }

    return this.findFallbackMatch(repositoryRoot, cleanReference);
  }

  private findFallbackMatch(repositoryRoot: string, reference: string): string | null {
    const tokens = new Set<string>();
    const cleanReference = reference.replace(/^['"`]+|['"`]+$/g, '').replace(/;$/, '').trim();
    const normalizedReference = cleanReference.replace(/\\/g, '/');
    const lastSegment = normalizedReference.split('/').pop()?.split('.').pop() ?? normalizedReference;

    tokens.add(lastSegment);
    tokens.add(lastSegment.replace(/\.java$/i, '').replace(/\.py$/i, '').replace(/\.ts$/i, '').replace(/\.js$/i, ''));
    tokens.add(normalizedReference.split('.').pop() ?? normalizedReference);

    const matches: string[] = [];
    const visit = (directory: string) => {
      for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
        const fullPath = path.join(directory, entry.name);
        if (entry.isDirectory()) {
          visit(fullPath);
          continue;
        }

        if (!entry.isFile()) {
          continue;
        }

        const baseName = path.basename(entry.name, path.extname(entry.name));
        const fileName = entry.name;
        if (tokens.has(baseName) || tokens.has(fileName)) {
          matches.push(fullPath);
        }
      }
    };

    visit(repositoryRoot);
    return matches[0] ?? null;
  }
}
