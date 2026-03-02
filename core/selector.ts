import { ProjectCoverage, TargetFile } from '../types';
import { logger } from '../utils/logger';
import path from 'path';

export interface SelectorOptions {
  threshold: number;
  maxFiles: number;
}

export class TargetSelector {
  public selectTargets(coverage: ProjectCoverage, options: SelectorOptions): TargetFile[] {
    logger.info(`Selecting targets with coverage below ${options.threshold}%...`);

    const targets: TargetFile[] = [];

    for (const [filePath, data] of Object.entries(coverage.files)) {
      const lineCoverage = data.lines.pct;

      if (this.shouldIgnore(filePath)) {
        logger.debug(`Skipping ignored file: ${filePath}`);
        continue;
      }

      if (lineCoverage < options.threshold) {
        targets.push({
          path: filePath,
          coverage: lineCoverage,
          isUncovered: lineCoverage === 0,
        });
      }
    }

    // Sort by: 0% coverage first, then lowest coverage
    const sortedTargets = targets.sort((a, b) => a.coverage - b.coverage);

    const limitedTargets = sortedTargets.slice(0, options.maxFiles);

    logger.success(`Identified ${limitedTargets.length} files for test generation.`);
    limitedTargets.forEach((t) => logger.debug(`Target: ${t.path} (${t.coverage}%)`));

    return limitedTargets;
  }

  private shouldIgnore(filePath: string): boolean {
    const ignoredPatterns = [
      'index.ts',
      'index.js',
      'types.ts',
      'constants.ts',
      '.test.',
      '.spec.',
      'config.',
      'node_modules',
      'dist',
      'coverage',
    ];

    const fileName = path.basename(filePath);
    return ignoredPatterns.some((pattern) => fileName.includes(pattern) || filePath.includes(pattern));
  }
}
