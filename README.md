# Universal AI Change Intelligence Platform

## MVP: Repository Discovery

This repository now contains a TypeScript-based backend foundation for repository discovery.

### Implemented capabilities
- Health check endpoint: GET /health
- Repository analysis endpoint: POST /api/v1/discovery/analyze
- Technology-agnostic universal project model output
- Manifest, language, framework, and package-manager detection for root-level repository files
- Recursive repository structure scanning with file and directory classification
- Ignored-path tracking for common generated/dependency directories
- Structured evidence and confidence for each detected fact

### Stack
- Node.js
- TypeScript
- Fastify
- Zod
- Pino
- dotenv
- Vitest
- tsx

### Example request
```json
{
  "repositoryPath": "/absolute/path/to/repository"
}
```