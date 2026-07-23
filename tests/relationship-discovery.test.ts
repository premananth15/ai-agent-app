import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DiscoveryEngine } from '../src/core/discovery-engine.js';

function createTempDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'relationships-'));
}

describe('Universal relationship discovery', () => {
  it('discovers TypeScript relative imports', () => {
    const dir = createTempDir();
    fs.mkdirSync(path.join(dir, 'src', 'api', 'routes'), { recursive: true });
    fs.mkdirSync(path.join(dir, 'src', 'services'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'src', 'api', 'routes', 'user.ts'), 'import user from "../../services/user";');
    fs.writeFileSync(path.join(dir, 'src', 'services', 'user.ts'), 'export default {};');

    const engine = new DiscoveryEngine();
    const result = engine.analyzeRepository(dir);

    expect(result.relationships.some((relationship) => relationship.type === 'IMPORTS')).toBe(true);
    expect(result.relationshipStatistics.imports).toBeGreaterThan(0);
  });

  it('discovers Python imports', () => {
    const dir = createTempDir();
    fs.mkdirSync(path.join(dir, 'app', 'api'), { recursive: true });
    fs.mkdirSync(path.join(dir, 'app', 'services'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'app', 'api', 'user.py'), 'from app.services.user_service import UserService');
    fs.writeFileSync(path.join(dir, 'app', 'services', 'user_service.py'), 'class UserService: pass');

    const engine = new DiscoveryEngine();
    const result = engine.analyzeRepository(dir);

    expect(result.relationships.some((relationship) => relationship.type === 'IMPORTS')).toBe(true);
  });

  it('discovers Java imports', () => {
    const dir = createTempDir();
    fs.mkdirSync(path.join(dir, 'src', 'main', 'java', 'controller'), { recursive: true });
    fs.mkdirSync(path.join(dir, 'src', 'main', 'java', 'service'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'src', 'main', 'java', 'controller', 'UserController.java'), 'import com.example.service.UserService;');
    fs.writeFileSync(path.join(dir, 'src', 'main', 'java', 'service', 'UserService.java'), 'class UserService {}');

    const engine = new DiscoveryEngine();
    const result = engine.analyzeRepository(dir);

    expect(result.relationships.some((relationship) => relationship.type === 'IMPORTS')).toBe(true);
  });

  it('tracks external dependencies', () => {
    const dir = createTempDir();
    fs.mkdirSync(path.join(dir, 'src', 'api', 'routes'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'src', 'api', 'routes', 'user.ts'), 'import fastify from "fastify";');

    const engine = new DiscoveryEngine();
    const result = engine.analyzeRepository(dir);

    expect(result.externalDependencies.some((dependency) => dependency.name === 'fastify')).toBe(true);
  });

  it('tracks unresolved dependencies', () => {
    const dir = createTempDir();
    fs.mkdirSync(path.join(dir, 'src', 'api', 'routes'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'src', 'api', 'routes', 'user.ts'), 'import "../services/missing";');

    const engine = new DiscoveryEngine();
    const result = engine.analyzeRepository(dir);

    expect(result.unresolvedDependencies.some((dependency) => dependency.reference === '../services/missing')).toBe(true);
  });

  it('produces deterministic relationship ids', () => {
    const dir = createTempDir();
    fs.mkdirSync(path.join(dir, 'src', 'api', 'routes'), { recursive: true });
    fs.mkdirSync(path.join(dir, 'src', 'services'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'src', 'api', 'routes', 'user.ts'), 'import user from "../../services/user";');
    fs.writeFileSync(path.join(dir, 'src', 'services', 'user.ts'), 'export default {};');

    const engine = new DiscoveryEngine();
    const result1 = engine.analyzeRepository(dir);
    const result2 = engine.analyzeRepository(dir);

    expect(result1.relationships[0]?.id).toBe(result2.relationships[0]?.id);
  });
});
