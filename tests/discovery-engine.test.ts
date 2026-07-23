import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DiscoveryEngine } from '../src/core/discovery-engine.js';

function createTempDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'discovery-'));
}

describe('DiscoveryEngine', () => {
  it('handles an empty repository', () => {
    const dir = createTempDir();
    const engine = new DiscoveryEngine();
    const result = engine.analyzeRepository(dir);

    expect(result.repository.name).toBe(path.basename(dir));
    expect(result.files.topLevelFiles).toEqual([]);
    expect(result.files.topLevelDirectories).toEqual([]);
    expect(result.summary.projectKind).toBe('unknown');
  });

  it('detects package.json', () => {
    const dir = createTempDir();
    fs.writeFileSync(path.join(dir, 'package.json'), '{}');
    const engine = new DiscoveryEngine();
    const result = engine.analyzeRepository(dir);

    expect(result.manifests.some((manifest) => manifest.value === 'package.json')).toBe(true);
    expect(result.technologies.languages.some((language) => language.value === 'JavaScript')).toBe(true);
  });

  it('detects package-lock as npm', () => {
    const dir = createTempDir();
    fs.writeFileSync(path.join(dir, 'package.json'), '{}');
    fs.writeFileSync(path.join(dir, 'package-lock.json'), '{}');
    const engine = new DiscoveryEngine();
    const result = engine.analyzeRepository(dir);

    expect(result.technologies.packageManagers.some((pm) => pm.value === 'npm')).toBe(true);
  });

  it('detects yarn lock', () => {
    const dir = createTempDir();
    fs.writeFileSync(path.join(dir, 'yarn.lock'), '');
    const engine = new DiscoveryEngine();
    const result = engine.analyzeRepository(dir);

    expect(result.technologies.packageManagers.some((pm) => pm.value === 'Yarn')).toBe(true);
  });

  it('detects pnpm lock', () => {
    const dir = createTempDir();
    fs.writeFileSync(path.join(dir, 'pnpm-lock.yaml'), '');
    const engine = new DiscoveryEngine();
    const result = engine.analyzeRepository(dir);

    expect(result.technologies.packageManagers.some((pm) => pm.value === 'pnpm')).toBe(true);
  });

  it('detects bun lock', () => {
    const dir = createTempDir();
    fs.writeFileSync(path.join(dir, 'bun.lock'), '');
    const engine = new DiscoveryEngine();
    const result = engine.analyzeRepository(dir);

    expect(result.technologies.packageManagers.some((pm) => pm.value === 'Bun')).toBe(true);
  });

  it('detects TypeScript from tsconfig', () => {
    const dir = createTempDir();
    fs.writeFileSync(path.join(dir, 'tsconfig.json'), '{}');
    const engine = new DiscoveryEngine();
    const result = engine.analyzeRepository(dir);

    expect(result.technologies.languages.some((language) => language.value === 'TypeScript')).toBe(true);
  });

  it('detects Python from requirements.txt', () => {
    const dir = createTempDir();
    fs.writeFileSync(path.join(dir, 'requirements.txt'), 'fastapi');
    const engine = new DiscoveryEngine();
    const result = engine.analyzeRepository(dir);

    expect(result.technologies.languages.some((language) => language.value === 'Python')).toBe(true);
  });

  it('detects Java from pom.xml', () => {
    const dir = createTempDir();
    fs.writeFileSync(path.join(dir, 'pom.xml'), '<project />');
    const engine = new DiscoveryEngine();
    const result = engine.analyzeRepository(dir);

    expect(result.technologies.languages.some((language) => language.value === 'Java')).toBe(true);
  });

  it('detects Go from go.mod', () => {
    const dir = createTempDir();
    fs.writeFileSync(path.join(dir, 'go.mod'), 'module test');
    const engine = new DiscoveryEngine();
    const result = engine.analyzeRepository(dir);

    expect(result.technologies.languages.some((language) => language.value === 'Go')).toBe(true);
  });

  it('detects Rust from Cargo.toml', () => {
    const dir = createTempDir();
    fs.writeFileSync(path.join(dir, 'Cargo.toml'), '[package]');
    const engine = new DiscoveryEngine();
    const result = engine.analyzeRepository(dir);

    expect(result.technologies.languages.some((language) => language.value === 'Rust')).toBe(true);
  });

  it('detects C# from csproj', () => {
    const dir = createTempDir();
    fs.writeFileSync(path.join(dir, 'example.csproj'), '<Project />');
    const engine = new DiscoveryEngine();
    const result = engine.analyzeRepository(dir);

    expect(result.technologies.languages.some((language) => language.value === 'C#')).toBe(true);
  });

  it('detects Fastify and React frameworks', () => {
    const dir = createTempDir();
    fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ dependencies: { fastify: '^5.0.0', react: '^18.0.0' } }));
    const engine = new DiscoveryEngine();
    const result = engine.analyzeRepository(dir);

    expect(result.technologies.frameworks.some((framework) => framework.value === 'Fastify')).toBe(true);
    expect(result.technologies.frameworks.some((framework) => framework.value === 'React')).toBe(true);
  });

  it('uses evidence and confidence for detected facts', () => {
    const dir = createTempDir();
    fs.writeFileSync(path.join(dir, 'package.json'), '{}');
    const engine = new DiscoveryEngine();
    const result = engine.analyzeRepository(dir);

    const language = result.technologies.languages[0];
    expect(language.evidence.length).toBeGreaterThan(0);
    expect(language.confidence.score).toBeGreaterThanOrEqual(0);
    expect(language.confidence.score).toBeLessThanOrEqual(1);
  });
});
