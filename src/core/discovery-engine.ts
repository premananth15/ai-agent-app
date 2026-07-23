import path from 'node:path';
import fs from 'node:fs';
import { createDiscoveryContext } from './discovery-context.js';
import { DetectorRegistry } from '../discovery/detectors/detector-registry.js';
import { ManifestDetector } from '../discovery/detectors/manifest-detector.js';
import { LanguageDetector } from '../discovery/detectors/language-detector.js';
import { FrameworkDetector } from '../discovery/detectors/framework-detector.js';
import { PackageManagerDetector } from '../discovery/detectors/package-manager-detector.js';
import { DiscoveryFailedError, InvalidPathError, PathNotDirectoryError, RepositoryNotFoundError } from '../domain/errors.js';
import type { UniversalProjectModel } from '../domain/models/universal-project.js';
import type { DetectorResult } from '../discovery/detectors/detector.interface.js';
import { RepositoryScanner } from '../discovery/scanning/repository-scanner.js';
import { ComponentDiscovery } from '../discovery/components/component-discovery.js';
import { RelationshipDiscovery } from '../discovery/relationships/relationship-discovery.js';

export class DiscoveryEngine {
  private readonly registry: DetectorRegistry;
  private readonly repositoryScanner: RepositoryScanner;
  private readonly componentDiscovery: ComponentDiscovery;
  private readonly relationshipDiscovery: RelationshipDiscovery;

  constructor() {
    this.registry = new DetectorRegistry([
      new ManifestDetector(),
      new LanguageDetector(),
      new FrameworkDetector(),
      new PackageManagerDetector(),
    ]);
    this.repositoryScanner = new RepositoryScanner();
    this.componentDiscovery = new ComponentDiscovery();
    this.relationshipDiscovery = new RelationshipDiscovery();
  }

  analyzeRepository(repositoryPath: string): UniversalProjectModel {
    if (!repositoryPath || typeof repositoryPath !== 'string' || repositoryPath.trim() === '') {
      throw new InvalidPathError();
    }

    const resolvedPath = path.resolve(repositoryPath);

    if (!fs.existsSync(resolvedPath)) {
      throw new RepositoryNotFoundError();
    }

    if (!fs.statSync(resolvedPath).isDirectory()) {
      throw new PathNotDirectoryError();
    }

    try {
      const context = createDiscoveryContext(resolvedPath);
      const detectorResults = this.registry.run(context);
      const repositoryStructure = this.repositoryScanner.scanRepository(resolvedPath);
      const components = this.componentDiscovery.discoverComponents(repositoryStructure.files);
      const { relationships, externalDependencies, unresolvedDependencies } = this.relationshipDiscovery.discoverRelationships(components, resolvedPath);

      const manifests = detectorResults
        .filter((result) => result.factType === 'manifest')
        .map((result) => ({
          value: result.value,
          evidence: result.evidence,
          confidence: result.confidence,
        }));

      const languages = detectorResults
        .filter((result) => result.factType === 'language')
        .map((result) => ({
          value: result.value,
          evidence: result.evidence,
          confidence: result.confidence,
        }));

      const frameworks = detectorResults
        .filter((result) => result.factType === 'framework')
        .map((result) => ({
          value: result.value,
          evidence: result.evidence,
          confidence: result.confidence,
        }));

      const packageManagers = detectorResults
        .filter((result) => result.factType === 'packageManager')
        .map((result) => ({
          value: result.value,
          evidence: result.evidence,
          confidence: result.confidence,
        }));

      const buildSystems = detectorResults
        .filter((result) => result.factType === 'buildSystem')
        .map((result) => ({
          value: result.value,
          evidence: result.evidence,
          confidence: result.confidence,
        }));

      const evidence = detectorResults.flatMap((result) => result.evidence);

      const projectKind = this.detectProjectKind({ manifests, languages, frameworks, packageManagers });

      return {
        repository: {
          name: context.repositoryName,
          path: context.repositoryPath,
        },
        summary: {
          projectKind,
          detectedAt: new Date().toISOString(),
        },
        files: {
          topLevelFiles: context.topLevelFiles,
          topLevelDirectories: context.topLevelDirectories,
        },
        technologies: {
          languages,
          frameworks,
          packageManagers,
          buildSystems,
        },
        manifests,
        repositoryStructure,
        components,
        componentStatistics: this.createComponentStatistics(components),
        relationships,
        externalDependencies,
        unresolvedDependencies,
        relationshipStatistics: this.createRelationshipStatistics(relationships),
        evidence,
      };
    } catch (error) {
      if (error instanceof Error) {
        throw new DiscoveryFailedError(error.message);
      }
      throw new DiscoveryFailedError();
    }
  }

  private createComponentStatistics(components: Array<{ type: string }>) {
    return {
      total: components.length,
      apiRoutes: components.filter((component) => component.type === 'API_ROUTE').length,
      apiControllers: components.filter((component) => component.type === 'API_CONTROLLER').length,
      services: components.filter((component) => component.type === 'SERVICE').length,
      dataAccess: components.filter((component) => component.type === 'DATA_ACCESS').length,
      domain: components.filter((component) => component.type === 'DOMAIN').length,
      infrastructure: components.filter((component) => component.type === 'INFRASTRUCTURE').length,
      tests: components.filter((component) => component.type === 'TEST').length,
      unknown: components.filter((component) => component.type === 'UNKNOWN').length,
    };
  }

  private createRelationshipStatistics(relationships: Array<{ type: string }>) {
    return {
      total: relationships.length,
      imports: relationships.filter((relationship) => relationship.type === 'IMPORTS').length,
      dependsOn: relationships.filter((relationship) => relationship.type === 'DEPENDS_ON').length,
      contains: relationships.filter((relationship) => relationship.type === 'CONTAINS').length,
    };
  }

  private detectProjectKind(input: {
    manifests: Array<{ value: string; evidence: DetectorResult['evidence']; confidence: DetectorResult['confidence'] }>;
    languages: Array<{ value: string; evidence: DetectorResult['evidence']; confidence: DetectorResult['confidence'] }>;
    frameworks: Array<{ value: string; evidence: DetectorResult['evidence']; confidence: DetectorResult['confidence'] }>;
    packageManagers: Array<{ value: string; evidence: DetectorResult['evidence']; confidence: DetectorResult['confidence'] }>;
  }): UniversalProjectModel['summary']['projectKind'] {
    if (input.manifests.length > 0) {
      if (input.frameworks.length > 0 || input.packageManagers.length > 0) {
        return 'application';
      }
      if (input.languages.some((language) => ['Python', 'Java', 'Go', 'Rust', 'C#'].includes(language.value))) {
        return 'service';
      }
      return 'library';
    }

    if (input.languages.length > 0 || input.frameworks.length > 0 || input.packageManagers.length > 0) {
      return 'tool';
    }

    return 'unknown';
  }
}
