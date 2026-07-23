import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { SystemAnalyzer } from '../src/core/system-analyzer.js';
import { AIContextBuilder } from '../src/core/ai-context-builder.js';

function createTempDir(prefix: string) {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

function writeRepo(dir: string, relativePath: string, content: string) {
  const absolutePath = path.join(dir, relativePath);
  fs.mkdirSync(path.dirname(absolutePath), { recursive: true });
  fs.writeFileSync(absolutePath, content);
}

describe('AIContextBuilder', () => {
  it('builds a normalized context for a single repository system', () => {
    const tempRoot = createTempDir('ai-context-single-');
    const repoDir = path.join(tempRoot, 'customer-api');
    fs.mkdirSync(repoDir, { recursive: true });
    writeRepo(repoDir, 'src/api/user.ts', 'import "fastify";');

    const systemAnalyzer = new SystemAnalyzer();
    const builder = new AIContextBuilder();
    const systemModel = systemAnalyzer.analyzeSystem({
      systemName: 'single-system',
      repositories: [{ name: 'customer-api', path: repoDir }],
    });
    const context = builder.build(systemModel);

    expect(context.system.name).toBe('single-system');
    expect(context.repositories).toHaveLength(1);
    expect(context.components.length).toBeGreaterThan(0);
  });

  it('builds a normalized context for multiple repositories', () => {
    const tempRoot = createTempDir('ai-context-multi-');
    const repoA = path.join(tempRoot, 'customer-api');
    const repoB = path.join(tempRoot, 'session-management');
    fs.mkdirSync(repoA, { recursive: true });
    fs.mkdirSync(repoB, { recursive: true });
    writeRepo(repoA, 'src/api/user.ts', 'import "@company/session-client";');
    writeRepo(repoB, 'src/service.py', 'from app import service');

    const systemAnalyzer = new SystemAnalyzer();
    const builder = new AIContextBuilder();
    const systemModel = systemAnalyzer.analyzeSystem({
      systemName: 'multi-system',
      repositories: [
        { name: 'customer-api', path: repoA },
        { name: 'session-management', path: repoB, aliases: ['@company/session-client'] },
      ],
    });
    const context = builder.build(systemModel);

    expect(context.repositories).toHaveLength(2);
    expect(context.crossRepositoryRelationships).toHaveLength(1);
  });

  it('preserves cross-repository relationships', () => {
    const tempRoot = createTempDir('ai-context-cross-');
    const repoA = path.join(tempRoot, 'customer-api');
    const repoB = path.join(tempRoot, 'session-management');
    fs.mkdirSync(repoA, { recursive: true });
    fs.mkdirSync(repoB, { recursive: true });
    writeRepo(repoA, 'src/api/user.ts', 'import "@company/session-client";');
    writeRepo(repoB, 'src/service.py', 'from app import service');

    const systemAnalyzer = new SystemAnalyzer();
    const builder = new AIContextBuilder();
    const systemModel = systemAnalyzer.analyzeSystem({
      systemName: 'cross-system',
      repositories: [
        { name: 'customer-api', path: repoA },
        { name: 'session-management', path: repoB, aliases: ['@company/session-client'] },
      ],
    });
    const context = builder.build(systemModel);

    expect(context.crossRepositoryRelationships[0]?.relationshipType).toBe('DEPENDS_ON_REPOSITORY');
    expect(context.crossRepositoryRelationships[0]?.resolved).toBe(true);
  });

  it('preserves unresolved dependencies', () => {
    const tempRoot = createTempDir('ai-context-unresolved-');
    const repoA = path.join(tempRoot, 'customer-api');
    const repoB = path.join(tempRoot, 'session-management');
    fs.mkdirSync(repoA, { recursive: true });
    fs.mkdirSync(repoB, { recursive: true });
    writeRepo(repoA, 'src/api/user.ts', 'import "@company/missing-client";');
    writeRepo(repoB, 'src/service.py', 'from app import service');

    const systemAnalyzer = new SystemAnalyzer();
    const builder = new AIContextBuilder();
    const systemModel = systemAnalyzer.analyzeSystem({
      systemName: 'unresolved-system',
      repositories: [
        { name: 'customer-api', path: repoA },
        { name: 'session-management', path: repoB },
      ],
    });
    const context = builder.build(systemModel);

    expect(context.unresolvedDependencies).toHaveLength(1);
    expect(context.unresolvedDependencies[0]?.resolved).toBe(false);
  });

  it('preserves evidence and confidence', () => {
    const tempRoot = createTempDir('ai-context-evidence-');
    const repoA = path.join(tempRoot, 'customer-api');
    fs.mkdirSync(repoA, { recursive: true });
    writeRepo(repoA, 'src/api/user.ts', 'import "fastify";');

    const systemAnalyzer = new SystemAnalyzer();
    const builder = new AIContextBuilder();
    const systemModel = systemAnalyzer.analyzeSystem({
      systemName: 'evidence-system',
      repositories: [{ name: 'customer-api', path: repoA }],
    });
    const context = builder.build(systemModel);

    expect(context.evidence.length).toBeGreaterThan(0);
    expect(context.components[0]?.confidence).toBeDefined();
  });

  it('produces deterministic output', () => {
    const tempRoot = createTempDir('ai-context-deterministic-');
    const repoA = path.join(tempRoot, 'customer-api');
    const repoB = path.join(tempRoot, 'session-management');
    fs.mkdirSync(repoA, { recursive: true });
    fs.mkdirSync(repoB, { recursive: true });
    writeRepo(repoA, 'src/api/user.ts', 'import "@company/session-client";');
    writeRepo(repoB, 'src/service.py', 'from app import service');

    const systemAnalyzer = new SystemAnalyzer();
    const builder = new AIContextBuilder();
    const first = builder.build(systemAnalyzer.analyzeSystem({
      systemName: 'same-system',
      repositories: [
        { name: 'customer-api', path: repoA },
        { name: 'session-management', path: repoB, aliases: ['@company/session-client'] },
      ],
    }));
    const second = builder.build(systemAnalyzer.analyzeSystem({
      systemName: 'same-system',
      repositories: [
        { name: 'customer-api', path: repoA },
        { name: 'session-management', path: repoB, aliases: ['@company/session-client'] },
      ],
    }));

    const normalize = (value: unknown) => JSON.parse(JSON.stringify(value, (_key, currentValue) => {
      if (currentValue && typeof currentValue === 'object' && 'observedAt' in currentValue) {
        return { ...currentValue, observedAt: undefined };
      }
      return currentValue;
    }));

    expect(normalize(first)).toEqual(normalize(second));
  });
});
