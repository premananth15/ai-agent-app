export type AnswerBasis = 'direct-evidence' | 'inference' | 'insufficient-evidence';

export interface AIAnswer {
  answer: string;
  provider: string;
  model: string;
  confidence: 'high' | 'medium' | 'low';
  evidenceReferences: string[];
  warnings: string[];
  basis?: AnswerBasis;
}
