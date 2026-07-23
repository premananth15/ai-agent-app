export class AppError extends Error {
  constructor(
    public readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export class InvalidPathError extends AppError {
  constructor(message = 'The provided repository path is invalid.') {
    super('INVALID_REPOSITORY_PATH', message);
  }
}

export class RepositoryNotFoundError extends AppError {
  constructor(message = 'The repository path does not exist.') {
    super('REPOSITORY_NOT_FOUND', message);
  }
}

export class PathNotDirectoryError extends AppError {
  constructor(message = 'The repository path must be a directory.') {
    super('PATH_NOT_DIRECTORY', message);
  }
}

export class DiscoveryFailedError extends AppError {
  constructor(message = 'Repository discovery failed.') {
    super('DISCOVERY_FAILED', message);
  }
}

export class DetectorExecutionError extends AppError {
  constructor(message = 'A detector failed while processing the repository.') {
    super('DETECTOR_EXECUTION_FAILED', message);
  }
}
