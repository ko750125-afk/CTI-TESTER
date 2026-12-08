export type ScaleId = 'NS' | 'HA' | 'RD' | 'PS' | 'SD' | 'CO' | 'ST';

export type ScaleCategory = 'temperament' | 'character';

export type ScoreLevel = 'low' | 'mid' | 'high';

export type AssessmentMode = 'quick' | 'full';

export interface ScaleMeta {
  id: ScaleId;
  category: ScaleCategory;
  name: string;
  englishName: string;
  metaphor: string;
  summary: string;
  lowLabel: string;
  highLabel: string;
  lowTrait: string;
  midTrait: string;
  highTrait: string;
}

export interface Question {
  id: number;
  scale: ScaleId;
  facet: string;
  text: string;
  reverse?: boolean;
  inQuickMode: boolean;
}

export interface ScaleScore {
  id: ScaleId;
  score: number; // 0 ~ 100
  rawAverage: number; // 1.0 ~ 5.0
  level: ScoreLevel;
  levelLabel: string;
}

export interface TemperamentArchetype {
  code: string;
  title: string;
  subtitle: string;
  description: string;
  innerDynamics: string;
  strengths: string[];
  blindSpots: string[];
}

export interface CharacterMaturity {
  index: number; // 0 ~ 100 (SD & CO weighted)
  stage: 'resilient' | 'balancing' | 'overloaded';
  stageTitle: string;
  diagnosis: string;
  counselorNote: string;
}

export interface ActionPrescription {
  category: string;
  trigger: string;
  solution: string;
}

export interface AssessmentProfile {
  nickname: string;
  mode: AssessmentMode;
  completedAt: string;
  scores: Record<ScaleId, ScaleScore>;
  archetype: TemperamentArchetype;
  maturity: CharacterMaturity;
  prescriptions: ActionPrescription[];
}

export interface CompactSharePayload {
  n: string; // nickname
  m: AssessmentMode;
  s: Record<ScaleId, number>; // 0~100 per scale
}

export interface ConflictPoint {
  scaleId: ScaleId;
  scaleName: string;
  diff: number;
  myScore: number;
  partnerScore: number;
  headline: string;
  misunderstanding: string;
  translation: string;
  scriptForMe: string;
  scriptForPartner: string;
}

export interface SynergyPoint {
  title: string;
  description: string;
}

export interface ComparisonReport {
  harmonySummary: string;
  coreDynamicTitle: string;
  coreDynamicDescription: string;
  conflicts: ConflictPoint[];
  synergies: SynergyPoint[];
  goldenRules: string[];
}
