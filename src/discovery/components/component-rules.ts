export const COMPONENT_RULES = [
  {
    pattern: /(^|\/)routes?\//i,
    type: 'API_ROUTE' as const,
    confidence: 'high' as const,
    detail: 'Path matches a routes directory convention.',
  },
  {
    pattern: /(^|\/)(controllers?|handlers?)\//i,
    type: 'API_CONTROLLER' as const,
    confidence: 'high' as const,
    detail: 'Path matches a controller or handler directory convention.',
  },
  {
    pattern: /(^|\/)(services?|service)\//i,
    type: 'SERVICE' as const,
    confidence: 'medium' as const,
    detail: 'Path matches a service directory convention.',
  },
  {
    pattern: /(^|\/)(repositories?|repository|dao|daos)\//i,
    type: 'DATA_ACCESS' as const,
    confidence: 'high' as const,
    detail: 'Path matches a repository or data-access directory convention.',
  },
  {
    pattern: /(^|\/)(models?|domain|domains)\//i,
    type: 'DOMAIN' as const,
    confidence: 'medium' as const,
    detail: 'Path matches a domain or model directory convention.',
  },
  {
    pattern: /(^|\/)(middleware|middlewares)\//i,
    type: 'MIDDLEWARE' as const,
    confidence: 'high' as const,
    detail: 'Path matches a middleware directory convention.',
  },
  {
    pattern: /(^|\/)(workers?|worker)\//i,
    type: 'WORKER' as const,
    confidence: 'high' as const,
    detail: 'Path matches a worker directory convention.',
  },
  {
    pattern: /(^|\/)(jobs?|job)\//i,
    type: 'JOB' as const,
    detail: 'Path matches a job directory convention.',
    confidence: 'high' as const,
  },
  {
    pattern: /(^|\/)(events?|event)\//i,
    type: 'EVENT_HANDLER' as const,
    confidence: 'medium' as const,
    detail: 'Path matches an event directory convention.',
  },
  {
    pattern: /(^|\/)(config|configs|\.config)\//i,
    type: 'CONFIGURATION' as const,
    confidence: 'high' as const,
    detail: 'Path matches a configuration directory convention.',
  },
  {
    pattern: /(^|\/)(terraform|k8s|kubernetes|\.github|\.devcontainer)\//i,
    type: 'INFRASTRUCTURE' as const,
    confidence: 'high' as const,
    detail: 'Path matches an infrastructure directory convention.',
  },
  {
    pattern: /(^|\/)(tests?|__tests__|specs?|spec)\//i,
    type: 'TEST' as const,
    confidence: 'high' as const,
    detail: 'Path matches a test-directory convention.',
  },
];
