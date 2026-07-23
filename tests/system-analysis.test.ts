import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { SystemAnalyzer } from '../src/core/system-analyzer.js';

function createTempDir(prefix: string) {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

function writeRepo(dir: string, relativePath: string, content: string) {
  const absolutePath = path.join(dir, relativePath);
  fs.mkdirSync(path.dirname(absolutePath), { recursive: true });
  fs.writeFileSync(absolutePath, content);
}

describe('Universal system analysis', () => {
  it('builds a cross-repository system map for multiple repositories', () => {
    const tempRoot = createTempDir('system-analysis-');
    const customerApi = path.join(tempRoot, 'customer-api');
    const sessionManagement = path.join(tempRoot, 'session-management');
    const profileService = path.join(tempRoot, 'profile-service');

    fs.mkdirSync(customerApi, { recursive: true });
    fs.mkdirSync(sessionManagement, { recursive: true });
    fs.mkdirSync(profileService, { recursive: true });

    writeRepo(customerApi, 'src/api/user.ts', 'import "@company/session-client";\nimport "@company/profile-client";');
    writeRepo(sessionManagement, 'src/service.py', 'from app import service');
    writeRepo(profileService, 'src/service.py', 'from app import service');

    const analyzer = new SystemAnalyzer();
    const result = analyzer.analyzeSystem({
      systemName: 'demo-system',
      repositories: [
        { name: 'customer-api', path: customerApi },
        { name: 'session-management', path: sessionManagement, aliases: ['@company/session-client'] },
        { name: 'profile-service', path: profileService, aliases: ['@company/profile-client'] },
      ],
    });

    expect(result.repositories).toHaveLength(3);
    expect(result.crossRepositoryRelationships).toHaveLength(2);
    expect(result.crossRepositoryRelationships.some((relationship) => relationship.dependency === '@company/session-client')).toBe(true);
    expect(result.crossRepositoryRelationships.some((relationship) => relationship.dependency === '@company/profile-client')).toBe(true);
    expect(result.summary.resolvedCrossRepositoryDependencies).toBe(2);
    expect(result.summary.unresolvedCrossRepositoryDependencies).toBe(0);
  });

  it('supports alias-based repository resolution', () => {
    const tempRoot = createTempDir('system-alias-');
    const repoA = path.join(tempRoot, 'customer-api');
    const repoB = path.join(tempRoot, 'session-management');

    fs.mkdirSync(repoA, { recursive: true });
    fs.mkdirSync(repoB, { recursive: true });

    writeRepo(repoA, 'src/api/user.ts', 'import "@company/session-client";');
    writeRepo(repoB, 'src/service.py', 'from app import service');

    const analyzer = new SystemAnalyzer();
    const result = analyzer.analyzeSystem({
      systemName: 'alias-system',
      repositories: [
        { name: 'customer-api', path: repoA },
        { name: 'session-management', path: repoB, aliases: ['@company/session-client'] },
      ],
    });

    expect(result.crossRepositoryRelationships[0]?.confidence.level).toBe('high');
    expect(result.crossRepositoryRelationships[0]?.resolved).toBe(true);
  });

  it('records unresolved dependencies without creating fake repositories', () => {
    const tempRoot = createTempDir('system-unresolved-');
    const repoA = path.join(tempRoot, 'customer-api');
    const repoB = path.join(tempRoot, 'session-management');

    fs.mkdirSync(repoA, { recursive: true });
    fs.mkdirSync(repoB, { recursive: true });

    writeRepo(repoA, 'src/api/user.ts', 'import "@company/missing-client";');
    writeRepo(repoB, 'src/service.py', 'from app import service');

    const analyzer = new SystemAnalyzer();
    const result = analyzer.analyzeSystem({
      systemName: 'unresolved-system',
      repositories: [
        { name: 'customer-api', path: repoA },
        { name: 'session-management', path: repoB },
      ],
    });

    expect(result.crossRepositoryRelationships).toHaveLength(0);
    expect(result.unresolvedDependencies).toHaveLength(1);
    expect(result.unresolvedDependencies[0]?.resolved).toBe(false);
    expect(result.summary.unresolvedCrossRepositoryDependencies).toBe(1);
  });

  it('produces deterministic repository and relationship ids', () => {
    const tempRoot = createTempDir('system-deterministic-');
    const repoA = path.join(tempRoot, 'customer-api');
    const repoB = path.join(tempRoot, 'session-management');

    fs.mkdirSync(repoA, { recursive: true });
    fs.mkdirSync(repoB, { recursive: true });

    writeRepo(repoA, 'src/api/user.ts', 'import "@company/session-client";');
    writeRepo(repoB, 'src/service.py', 'from app import service');

    const analyzer = new SystemAnalyzer();
    const first = analyzer.analyzeSystem({
      systemName: 'same-system',
      repositories: [
        { name: 'customer-api', path: repoA },
        { name: 'session-management', path: repoB, aliases: ['@company/session-client'] },
      ],
    });
    const second = analyzer.analyzeSystem({
      systemName: 'same-system',
      repositories: [
        { name: 'customer-api', path: repoA },
        { name: 'session-management', path: repoB, aliases: ['@company/session-client'] },
      ],
    });

    expect(first.repositories[0]?.id).toBe(second.repositories[0]?.id);
    expect(first.crossRepositoryRelationships[0]?.id).toBe(second.crossRepositoryRelationships[0]?.id);
  });

  it('returns an empty model for an empty repository list', () => {
    const analyzer = new SystemAnalyzer();
    const result = analyzer.analyzeSystem({ systemName: 'empty-system', repositories: [] });

    expect(result.repositories).toEqual([]);
    expect(result.crossRepositoryRelationships).toEqual([]);
    expect(result.summary.repositoryCount).toBe(0);
  });
});
