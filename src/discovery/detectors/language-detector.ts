import path from 'node:path';
import { createEvidence } from '../../domain/models/evidence.js';
import { createConfidence } from '../../domain/models/confidence.js';
import type { DiscoveryContext } from '../../core/discovery-context.js';
import type { TechnologyDetector } from './detector.interface.js';

export class LanguageDetector implements TechnologyDetector {
  id = 'language-detector';
  priority = 20;

  detect(context: DiscoveryContext) {
    const results: Array<{ factType: string; value: string; evidence: ReturnType<typeof createEvidence>[]; confidence: ReturnType<typeof createConfidence> }> = [];

    if (context.topLevelFiles.includes('package.json')) {
      results.push({
        factType: 'language',
        value: 'JavaScript',
        evidence: [createEvidence(`file:${path.join(context.repositoryPath, 'package.json')}`, 'package.json is present at the repository root.')],
        confidence: createConfidence('medium', 0.7, 'Manifest suggests a JavaScript ecosystem project.'),
      });
    }

    if (context.topLevelFiles.includes('tsconfig.json')) {
      results.push({
        factType: 'language',
        value: 'TypeScript',
        evidence: [createEvidence(`file:${path.join(context.repositoryPath, 'tsconfig.json')}`, 'tsconfig.json is present at the repository root.')],
        confidence: createConfidence('high', 0.95, 'TypeScript configuration file detected.'),
      });
    }

    if (context.topLevelFiles.includes('requirements.txt')) {
      results.push({
        factType: 'language',
        value: 'Python',
        evidence: [createEvidence(`file:${path.join(context.repositoryPath, 'requirements.txt')}`, 'requirements.txt is present at the repository root.')],
        confidence: createConfidence('high', 0.95, 'Python dependency manifest detected.'),
      });
    }

    if (context.topLevelFiles.includes('pyproject.toml')) {
      results.push({
        factType: 'language',
        value: 'Python',
        evidence: [createEvidence(`file:${path.join(context.repositoryPath, 'pyproject.toml')}`, 'pyproject.toml is present at the repository root.')],
        confidence: createConfidence('high', 0.95, 'Python packaging configuration detected.'),
      });
    }

    if (context.topLevelFiles.includes('pom.xml')) {
      results.push({
        factType: 'language',
        value: 'Java',
        evidence: [createEvidence(`file:${path.join(context.repositoryPath, 'pom.xml')}`, 'pom.xml is present at the repository root.')],
        confidence: createConfidence('high', 0.95, 'Java Maven build descriptor detected.'),
      });
    }

    if (context.topLevelFiles.includes('build.gradle') || context.topLevelFiles.includes('build.gradle.kts')) {
      results.push({
        factType: 'language',
        value: 'Kotlin',
        evidence: [createEvidence(`file:${path.join(context.repositoryPath, context.topLevelFiles.find((file) => file === 'build.gradle' || file === 'build.gradle.kts') ?? 'build.gradle')}`, 'Gradle build file detected.')],
        confidence: createConfidence('medium', 0.8, 'Gradle build file suggests a JVM-based project.'),
      });
    }

    if (context.topLevelFiles.some((file) => file.endsWith('.csproj'))) {
      results.push({
        factType: 'language',
        value: 'C#',
        evidence: [createEvidence(`file:${path.join(context.repositoryPath, context.topLevelFiles.find((file) => file.endsWith('.csproj')) ?? '')}`, '.csproj manifest detected.')],
        confidence: createConfidence('high', 0.95, 'C# project file detected.'),
      });
    }

    if (context.topLevelFiles.includes('go.mod')) {
      results.push({
        factType: 'language',
        value: 'Go',
        evidence: [createEvidence(`file:${path.join(context.repositoryPath, 'go.mod')}`, 'go.mod is present at the repository root.')],
        confidence: createConfidence('high', 0.95, 'Go module manifest detected.'),
      });
    }

    if (context.topLevelFiles.includes('Cargo.toml')) {
      results.push({
        factType: 'language',
        value: 'Rust',
        evidence: [createEvidence(`file:${path.join(context.repositoryPath, 'Cargo.toml')}`, 'Cargo.toml is present at the repository root.')],
        confidence: createConfidence('high', 0.95, 'Rust manifest detected.'),
      });
    }

    return results;
  }
}
