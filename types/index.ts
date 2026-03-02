export type ProjectType = 'ts' | 'js';

export interface ProjectInfo {
  projectType: ProjectType;
  hasJest: boolean;
  rootPath: string;
}

export interface CoverageSummary {
  total: number;
  covered: number;
  skipped: number;
  pct: number;
}

export interface FileCoverage {
  lines: CoverageSummary;
  functions: CoverageSummary;
  statements: CoverageSummary;
  branches: CoverageSummary;
}

export interface ProjectCoverage {
  global: FileCoverage;
  files: Record<string, FileCoverage>;
}

export interface TargetFile {
  path: string;
  coverage: number;
  isUncovered: boolean;
}
