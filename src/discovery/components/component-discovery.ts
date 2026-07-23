import path from 'node:path';
import type { RepositoryFile } from '../../domain/models/repository-structure.js';
import type { UniversalComponent } from '../../domain/models/universal-component.js';
import { classifyComponent } from './component-classifier.js';

export class ComponentDiscovery {
  discoverComponents(files: RepositoryFile[]): UniversalComponent[] {
    return files
      .filter((file) => this.isCandidate(file))
      .map((file) => {
        const extension = file.extension;
        const technology = this.inferTechnology(extension, file.relativePath);
        return classifyComponent({
          filePath: file.path,
          relativePath: file.relativePath,
          fileName: file.name,
          extension,
          technology,
        });
      });
  }

  private isCandidate(file: RepositoryFile): boolean {
    if (file.category === 'MANIFEST' || file.category === 'DOCUMENTATION' || file.category === 'CONFIGURATION') {
      return false;
    }

    if (file.extension === null) {
      return false;
    }

    return true;
  }

  private inferTechnology(extension: string | null, relativePath: string): string | null {
    if (extension === '.ts' || extension === '.tsx' || extension === '.js' || extension === '.jsx') {
      return 'TypeScript/JavaScript';
    }
    if (extension === '.py') {
      return 'Python';
    }
    if (extension === '.java') {
      return 'Java';
    }
    if (extension === '.kt' || extension === '.kts') {
      return 'Kotlin';
    }
    if (extension === '.cs') {
      return 'C#';
    }
    if (extension === '.go') {
      return 'Go';
    }
    if (extension === '.rs') {
      return 'Rust';
    }
    if (extension === '.rb') {
      return 'Ruby';
    }
    if (extension === '.php') {
      return 'PHP';
    }
    if (relativePath.includes('docker-compose') || relativePath.includes('terraform') || relativePath.includes('k8s')) {
      return 'Infrastructure';
    }
    return null;
  }
}
