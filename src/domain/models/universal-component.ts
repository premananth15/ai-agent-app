import type { Confidence } from './confidence.js';
import type { EvidenceRecord } from './evidence.js';

export type UniversalComponentType =
  | 'APPLICATION'
  | 'API'
  | 'API_ROUTE'
  | 'API_CONTROLLER'
  | 'SERVICE'
  | 'DOMAIN'
  | 'DATA_ACCESS'
  | 'DATABASE'
  | 'CONFIGURATION'
  | 'INFRASTRUCTURE'
  | 'WORKER'
  | 'JOB'
  | 'EVENT_HANDLER'
  | 'MIDDLEWARE'
  | 'UTILITY'
  | 'TEST'
  | 'UNKNOWN';

export interface UniversalComponent {
  id: string;
  name: string;
  type: UniversalComponentType;
  path: string;
  relativePath: string;
  technology: string | null;
  evidence: EvidenceRecord[];
  confidence: Confidence;
  parentComponentId?: string | null;
}

export interface ComponentStatistics {
  total: number;
  apiRoutes: number;
  apiControllers: number;
  services: number;
  dataAccess: number;
  domain: number;
  infrastructure: number;
  tests: number;
  unknown: number;
}
