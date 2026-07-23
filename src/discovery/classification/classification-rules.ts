export const SOURCE_EXTENSIONS = new Set([
  '.ts',
  '.tsx',
  '.js',
  '.jsx',
  '.py',
  '.java',
  '.kt',
  '.kts',
  '.cs',
  '.go',
  '.rs',
  '.rb',
  '.php',
  '.c',
  '.cpp',
  '.cc',
  '.h',
  '.hpp',
  '.swift',
]);

export const CONFIGURATION_EXTENSIONS = new Set([
  '.json',
  '.yaml',
  '.yml',
  '.toml',
  '.ini',
  '.cfg',
  '.conf',
  '.properties',
  '.xml',
]);

export const DOCUMENTATION_NAMES = new Set([
  'README',
  'README.md',
  'README.txt',
  'LICENSE',
  'LICENSE.md',
  'CHANGELOG',
  'CHANGELOG.md',
  'CONTRIBUTING.md',
  'docs',
]);

export const MANIFEST_NAMES = new Set([
  'package.json',
  'requirements.txt',
  'pyproject.toml',
  'pom.xml',
  'build.gradle',
  'build.gradle.kts',
  'go.mod',
  'Cargo.toml',
]);

export const BUILD_NAMES = new Set(['Dockerfile', 'Makefile', 'Procfile', 'justfile']);

export const INFRASTRUCTURE_NAMES = new Set([
  'docker-compose.yml',
  'docker-compose.yaml',
  'terraform',
  'k8s',
  'kubernetes',
  '.github',
  '.devcontainer',
]);

export const IGNORE_DIRECTORIES = new Set([
  'node_modules',
  '.git',
  'dist',
  'build',
  'target',
  'coverage',
  '.next',
  'out',
  'bin',
  'obj',
  'vendor',
]);

export const SOURCE_DIRECTORY_NAMES = new Set(['src', 'lib']);
export const TEST_DIRECTORY_NAMES = new Set(['test', 'tests', '__tests__', 'spec', 'specs']);
export const CONFIGURATION_DIRECTORY_NAMES = new Set(['config', 'configs', '.config']);
export const DOCUMENTATION_DIRECTORY_NAMES = new Set(['docs', 'doc', 'documentation']);
export const BUILD_DIRECTORY_NAMES = new Set(['build', 'dist', 'out', 'target', 'coverage']);
export const INFRASTRUCTURE_DIRECTORY_NAMES = new Set(['terraform', 'k8s', 'kubernetes', '.github', '.devcontainer']);
