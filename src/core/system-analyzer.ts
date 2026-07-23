import path from 'node:path';
import fs from 'node:fs';
import { DiscoveryEngine } from './discovery-engine.js';
import { createConfidence } from '../domain/models/confidence.js';
import { createEvidence } from '../domain/models/evidence.js';
import type { Confidence } from '../domain/models/confidence.js';
import type { EvidenceRecord } from '../domain/models/evidence.js';
import type { UniversalProjectModel } from '../domain/models/universal-project.js';
import type { UniversalSystemModel, UniversalRepository, CrossRepositoryRelationship, RepositoryDescriptor } from '../domain/models/universal-system.js';

export interface SystemAnalysisRequest {
  systemName: string;
  repositories: RepositoryDescriptor[];
}

export class SystemAnalyzer {
  constructor(private readonly discoveryEngine = new DiscoveryEngine()) {}

  analyzeSystem(request: SystemAnalysisRequest): UniversalSystemModel {
    const repositories = request.repositories
      .filter((repository) => Boolean(repository?.path))
      .map((repository) => this.analyzeRepository(repository));

    const repositoryById = new Map(repositories.map((repository) => [repository.id, repository]));
    const crossRepositoryRelationships: CrossRepositoryRelationship[] = [];
    const unresolvedDependencies: Array<{
      dependency: string;
      sourceRepositoryId: string;
      resolved: boolean;
      evidence: EvidenceRecord[];
      confidence: Confidence;
    }> = [];

    for (const repository of repositories) {
      const repositoryDependencies = this.extractRepositoryDependencies(repository.project);
      for (const dependency of repositoryDependencies) {
        const match = this.findRepositoryByDependency(repositories, dependency, repository);
        if (match) {
          crossRepositoryRelationships.push(this.createRelationship(repository, match.repository, dependency, match.confidence));
        } else {
          unresolvedDependencies.push({
            dependency,
            sourceRepositoryId: repository.id,
            resolved: false,
            evidence: [createEvidence('repository-catalog', `Dependency ${dependency} could not be resolved to a repository.`)],
            confidence: createConfidence('low', 0.2, 'No repository in the catalog matched the dependency.'),
          });
        }
      }
    }

    const systemModel: UniversalSystemModel = {
      id: this.createDeterministicSystemId(request.systemName, repositories),
      name: request.systemName || 'unnamed-system',
      repositories,
      crossRepositoryRelationships,
      externalDependencies: repositories.flatMap((repository) => repository.project.externalDependencies),
      unresolvedDependencies: unresolvedDependencies.map((dependency) => ({
        sourceRepositoryId: dependency.sourceRepositoryId,
        dependency: dependency.dependency,
        resolved: dependency.resolved,
        evidence: dependency.evidence,
        confidence: dependency.confidence,
      })),
      evidence: [
        createEvidence('system-analyzer', `Analyzed ${repositories.length} repositories.`),
      ],
      confidence: createConfidence('medium', 0.6, 'Cross-repository relationships were resolved using repository metadata and dependency aliases.'),
      summary: {
        repositoryCount: repositories.length,
        resolvedCrossRepositoryDependencies: crossRepositoryRelationships.length,
        unresolvedCrossRepositoryDependencies: unresolvedDependencies.length,
      },
    };

    return systemModel;
  }

  private analyzeRepository(repository: RepositoryDescriptor): UniversalRepository {
    const project = this.discoveryEngine.analyzeRepository(repository.path);
    const repositoryId = this.createDeterministicRepositoryId(repository.name, repository.path);
    return {
      id: repositoryId,
      name: repository.name,
      path: path.resolve(repository.path),
      project,
      technologySummary: {
        languages: project.technologies.languages.map((lang) => lang.value),
        frameworks: project.technologies.frameworks.map((framework) => framework.value),
        packageManagers: project.technologies.packageManagers.map((manager) => manager.value),
      },
      evidence: [
        createEvidence('discovery-engine', `Repository ${repository.name} analyzed.`),
      ],
      confidence: createConfidence('medium', 0.7, 'Repository analysis completed successfully.'),
      aliases: repository.aliases ?? [],
    };
  }

  private extractRepositoryDependencies(project: UniversalProjectModel): string[] {
    const dependencies = new Set<string>();
    for (const dependency of project.externalDependencies) {
      if (dependency.name) {
        dependencies.add(dependency.name);
      }
    }

    for (const dependency of project.unresolvedDependencies) {
      if (this.isRepositoryLikeDependency(dependency.reference)) {
        dependencies.add(dependency.reference);
      }
    }

    return Array.from(dependencies);
  }

  private isRepositoryLikeDependency(reference: string): boolean {
    const normalized = reference.trim();
    if (!normalized || normalized.startsWith('.') || normalized.startsWith('/') || normalized.startsWith('http')) {
      return false;
    }

    return normalized.startsWith('@') || normalized.includes('/') || normalized.includes('-');
  }

  private findRepositoryByDependency(repositories: UniversalRepository[], dependency: string, sourceRepository: UniversalRepository): { repository: UniversalRepository; confidence: Confidence } | null {
    const normalizedDependency = dependency.trim().toLowerCase();
    const candidates = repositories.filter((repository) => repository.id !== sourceRepository.id);

    for (const candidate of candidates) {
      const aliases = [
        candidate.name.toLowerCase(),
        candidate.project.repository.name?.toLowerCase(),
        ...(candidate.aliases ?? []).map((alias) => alias.toLowerCase()),
      ].filter(Boolean) as string[];

      if (aliases.includes(normalizedDependency)) {
        const usedAlias = (candidate.aliases ?? []).some((alias) => alias.toLowerCase() === normalizedDependency);
        return {
          repository: candidate,
          confidence: createConfidence(usedAlias ? 'high' : 'medium', usedAlias ? 0.95 : 0.75, usedAlias ? 'The dependency matched an explicit repository alias.' : 'The dependency matched a repository name.'),
        };
      }
    }

    return null;
  }

  private createRelationship(sourceRepository: UniversalRepository, targetRepository: UniversalRepository, dependency: string, confidence: Confidence): CrossRepositoryRelationship {
    return {
      id: this.createDeterministicRelationshipId(sourceRepository.id, 'DEPENDS_ON_REPOSITORY', targetRepository.id, dependency),
      sourceRepositoryId: sourceRepository.id,
      targetRepositoryId: targetRepository.id,
      type: 'DEPENDS_ON_REPOSITORY',
      dependency,
      evidence: [createEvidence('repository-catalog', `Dependency ${dependency} resolved to repository ${targetRepository.name}.`)],
      confidence,
      resolved: true,
    };
  }

  private createDeterministicRepositoryId(name: string, path: string): string {
    return `repo-${this.hash(`${name}:${path}`)}`;
  }

  private createDeterministicSystemId(name: string, repositories: UniversalRepository[]): string {
    const repositoryIds = repositories.map((repository) => repository.id).sort().join('|');
    return `system-${this.hash(`${name}:${repositoryIds}`)}`;
  }

  private createDeterministicRelationshipId(sourceRepositoryId: string, relationshipType: string, targetRepositoryId: string, dependency: string): string {
    return `rel-${this.hash(`${sourceRepositoryId}:${relationshipType}:${targetRepositoryId}:${dependency}`)}`;
  }

  private hash(input: string): string {
    let hash = 0;
    for (let index = 0; index < input.length; index += 1) {
      hash = (hash << 5) - hash + input.charCodeAt(index);
      hash |= 0;
    }
    return Math.abs(hash).toString(16);
  }
}
