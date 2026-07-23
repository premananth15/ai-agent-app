export interface RelationshipRule {
  pattern: RegExp;
  type: 'IMPORTS' | 'DEPENDS_ON';
  detail: string;
}

export const RELATIONSHIP_RULES: RelationshipRule[] = [
  {
    pattern: /import\s+(?:[^;]+?from\s+)?['"]([^'"]+)['"]/gm,
    type: 'IMPORTS',
    detail: 'Matched a standard import statement.',
  },
  {
    pattern: /require\(['"]([^'"]+)['"]\)/gm,
    type: 'IMPORTS',
    detail: 'Matched a CommonJS require statement.',
  },
  {
    pattern: /using\s+([^;\s]+)/gm,
    type: 'DEPENDS_ON',
    detail: 'Matched a C# using directive.',
  },
  {
    pattern: /import\s+['"]([^'"]+)['"]/gm,
    type: 'IMPORTS',
    detail: 'Matched a Go or module import statement.',
  },
  {
    pattern: /use\s+([^;\s]+)/gm,
    type: 'IMPORTS',
    detail: 'Matched a Rust use statement.',
  },
  {
    pattern: /require\s+['"]([^'"]+)['"]/gm,
    type: 'IMPORTS',
    detail: 'Matched a Ruby require statement.',
  },
  {
    pattern: /use\s+([^;\s]+)/gm,
    type: 'IMPORTS',
    detail: 'Matched a PHP use statement.',
  },
  {
    pattern: /\bfrom\s+([A-Za-z0-9_./-]+)\s+import\b/gm,
    type: 'IMPORTS',
    detail: 'Matched a Python-style from import statement.',
  },
  {
    pattern: /\bimport\s+([A-Za-z0-9_.$-]+(?:\.[A-Za-z0-9_.$-]+)*)\s*;/gm,
    type: 'IMPORTS',
    detail: 'Matched a Java-style import statement.',
  },
];

export const EXTERNAL_DEPENDENCY_PREFIXES = ['@', 'fastify', 'express', 'react', 'next'];
