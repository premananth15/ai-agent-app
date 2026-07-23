import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DiscoveryEngine } from '../src/core/discovery-engine.js';

function createTempDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'components-'));
}

describe('Universal component discovery', () => {
  it('discovers TypeScript route components', () => {
    const dir = createTempDir();
    fs.mkdirSync(path.join(dir, 'src', 'api', 'routes'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'src', 'api', 'routes', 'user.ts'), 'export const x = 1;');

    const engine = new DiscoveryEngine();
    const result = engine.analyzeRepository(dir);

    const route = result.components.find((component) => component.type === 'API_ROUTE');
    expect(route?.name).toBe('user');
    expect(route?.technology).toBe('TypeScript/JavaScript');
    expect(route?.confidence.level).toBe('high');
  });

  it('discovers Java controllers and service components', () => {
    const dir = createTempDir();
    fs.mkdirSync(path.join(dir, 'src', 'main', 'java', 'controller'), { recursive: true });
    fs.mkdirSync(path.join(dir, 'src', 'main', 'java', 'service'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'src', 'main', 'java', 'controller', 'UserController.java'), 'class UserController {}');
    fs.writeFileSync(path.join(dir, 'src', 'main', 'java', 'service', 'UserService.java'), 'class UserService {}');

    const engine = new DiscoveryEngine();
    const result = engine.analyzeRepository(dir);

    expect(result.components.some((component) => component.type === 'API_CONTROLLER')).toBe(true);
    expect(result.components.some((component) => component.type === 'SERVICE')).toBe(true);
  });

  it('discovers Python services and data access', () => {
    const dir = createTempDir();
    fs.mkdirSync(path.join(dir, 'app', 'services'), { recursive: true });
    fs.mkdirSync(path.join(dir, 'app', 'repositories'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'app', 'services', 'user_service.py'), 'def foo(): pass');
    fs.writeFileSync(path.join(dir, 'app', 'repositories', 'user_repository.py'), 'def bar(): pass');

    const engine = new DiscoveryEngine();
    const result = engine.analyzeRepository(dir);

    expect(result.components.some((component) => component.type === 'SERVICE')).toBe(true);
    expect(result.components.some((component) => component.type === 'DATA_ACCESS')).toBe(true);
  });

  it('discovers C# controllers', () => {
    const dir = createTempDir();
    fs.mkdirSync(path.join(dir, 'Controllers'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'Controllers', 'UserController.cs'), 'public class UserController {}');

    const engine = new DiscoveryEngine();
    const result = engine.analyzeRepository(dir);

    expect(result.components.some((component) => component.type === 'API_CONTROLLER')).toBe(true);
  });

  it('discovers Go handlers and Rust modules', () => {
    const dir = createTempDir();
    fs.mkdirSync(path.join(dir, 'handlers'), { recursive: true });
    fs.mkdirSync(path.join(dir, 'src'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'handlers', 'user.go'), 'package handlers');
    fs.writeFileSync(path.join(dir, 'src', 'lib.rs'), 'fn main() {}');

    const engine = new DiscoveryEngine();
    const result = engine.analyzeRepository(dir);

    expect(result.components.some((component) => component.type === 'API_CONTROLLER')).toBe(true);
    expect(result.components.some((component) => component.type === 'UNKNOWN')).toBe(true);
  });

  it('produces deterministic component ids', () => {
    const dir = createTempDir();
    fs.mkdirSync(path.join(dir, 'src', 'services'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'src', 'services', 'user.ts'), 'export {};');

    const engine = new DiscoveryEngine();
    const result1 = engine.analyzeRepository(dir);
    const result2 = engine.analyzeRepository(dir);

    expect(result1.components[0]?.id).toBe(result2.components[0]?.id);
  });

  it('calculates component statistics', () => {
    const dir = createTempDir();
    fs.mkdirSync(path.join(dir, 'src', 'api', 'routes'), { recursive: true });
    fs.mkdirSync(path.join(dir, 'src', 'services'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'src', 'api', 'routes', 'user.ts'), 'export {};');
    fs.writeFileSync(path.join(dir, 'src', 'services', 'user.ts'), 'export {};');

    const engine = new DiscoveryEngine();
    const result = engine.analyzeRepository(dir);

    expect(result.componentStatistics.total).toBeGreaterThan(0);
    expect(result.componentStatistics.apiRoutes).toBeGreaterThanOrEqual(1);
    expect(result.componentStatistics.services).toBeGreaterThanOrEqual(1);
  });
});
