import { afterEach, describe, expect, it } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { buildApp } from '../../src/app/app.js';

function createTempDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'api-discovery-'));
}

describe('Discovery API', () => {
  const tempDirs: string[] = [];

  afterEach(() => {
    tempDirs.forEach((dir) => {
      fs.rmSync(dir, { recursive: true, force: true });
    });
    tempDirs.length = 0;
  });

  it('returns health status', async () => {
    const app = await buildApp();
    const response = await app.inject({ method: 'GET', url: '/health' });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ status: 'ok' });
  });

  it('analyzes a repository successfully', async () => {
    const dir = createTempDir();
    tempDirs.push(dir);
    fs.writeFileSync(path.join(dir, 'package.json'), '{}');

    const app = await buildApp();
    const response = await app.inject({
      method: 'POST',
      url: '/api/v1/discovery/analyze',
      payload: { repositoryPath: dir },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().repository.path).toBe(dir);
    expect(response.json().manifests.some((manifest: { value: string }) => manifest.value === 'package.json')).toBe(true);
    expect(response.json().repositoryStructure).toBeDefined();
  });

  it('returns validation error for invalid request', async () => {
    const app = await buildApp();
    const response = await app.inject({
      method: 'POST',
      url: '/api/v1/discovery/analyze',
      payload: { repositoryPath: '' },
    });

    expect(response.statusCode).toBe(400);
    expect(response.json().error.code).toBe('INVALID_REQUEST');
  });

  it('returns repository-not-found error', async () => {
    const app = await buildApp();
    const response = await app.inject({
      method: 'POST',
      url: '/api/v1/discovery/analyze',
      payload: { repositoryPath: '/tmp/repository-does-not-exist-123456' },
    });

    expect(response.statusCode).toBe(400);
    expect(response.json().error.code).toBe('REPOSITORY_NOT_FOUND');
  });
});
