import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DiscoveryEngine } from '../src/core/discovery-engine.js';

function createTempDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'structure-'));
}

describe('Repository structure discovery', () => {
  it('returns an empty structure for an empty repository', () => {
    const dir = createTempDir();
    const engine = new DiscoveryEngine();
    const result = engine.analyzeRepository(dir);

    expect(result.repositoryStructure.files).toEqual([]);
    expect(result.repositoryStructure.directories).toEqual([]);
    expect(result.repositoryStructure.statistics.totalFiles).toBe(0);
    expect(result.repositoryStructure.statistics.totalDirectories).toBe(0);
  });

  it('recursively discovers nested source and test files', () => {
    const dir = createTempDir();
    fs.mkdirSync(path.join(dir, 'src', 'api', 'routes'), { recursive: true });
    fs.mkdirSync(path.join(dir, 'tests', 'unit'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'src', 'api', 'routes', 'discovery.ts'), 'export const x = 1;');
    fs.writeFileSync(path.join(dir, 'tests', 'unit', 'discovery.test.ts'), 'it("works", () => {});');

    const engine = new DiscoveryEngine();
    const result = engine.analyzeRepository(dir);

    expect(result.repositoryStructure.files.some((file) => file.relativePath === 'src/api/routes/discovery.ts')).toBe(true);
    expect(result.repositoryStructure.files.some((file) => file.relativePath === 'tests/unit/discovery.test.ts')).toBe(true);
    expect(result.repositoryStructure.statistics.sourceFiles).toBe(1);
    expect(result.repositoryStructure.statistics.testFiles).toBe(1);
  });

  it('classifies configuration, manifest and documentation files', () => {
    const dir = createTempDir();
    fs.writeFileSync(path.join(dir, 'package.json'), '{}');
    fs.writeFileSync(path.join(dir, 'tsconfig.json'), '{}');
    fs.writeFileSync(path.join(dir, 'README.md'), '# Test');

    const engine = new DiscoveryEngine();
    const result = engine.analyzeRepository(dir);

    expect(result.repositoryStructure.files.find((file) => file.relativePath === 'package.json')?.category).toBe('MANIFEST');
    expect(result.repositoryStructure.files.find((file) => file.relativePath === 'tsconfig.json')?.category).toBe('CONFIGURATION');
    expect(result.repositoryStructure.files.find((file) => file.relativePath === 'README.md')?.category).toBe('DOCUMENTATION');
  });

  it('ignores common generated directories and records ignored paths', () => {
    const dir = createTempDir();
    fs.mkdirSync(path.join(dir, 'node_modules', 'pkg'), { recursive: true });
    fs.mkdirSync(path.join(dir, 'dist'), { recursive: true });
    fs.mkdirSync(path.join(dir, 'src'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'node_modules', 'pkg', 'index.js'), 'module.exports = {};');
    fs.writeFileSync(path.join(dir, 'dist', 'app.js'), 'console.log(1);');
    fs.writeFileSync(path.join(dir, 'src', 'index.ts'), 'export {};');

    const engine = new DiscoveryEngine();
    const result = engine.analyzeRepository(dir);

    expect(result.repositoryStructure.ignoredPaths.some((ignored) => ignored.path === 'node_modules')).toBe(true);
    expect(result.repositoryStructure.ignoredPaths.some((ignored) => ignored.path === 'dist')).toBe(true);
    expect(result.repositoryStructure.files.some((file) => file.relativePath === 'src/index.ts')).toBe(true);
    expect(result.repositoryStructure.files.some((file) => file.relativePath === 'node_modules/pkg/index.js')).toBe(false);
  });
});
