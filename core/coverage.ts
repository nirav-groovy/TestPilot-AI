import fs from 'fs';
import path from 'path';
import { execute } from '../utils/exec';
import { logger } from '../utils/logger';
import { ProjectCoverage } from '../types';

export class CoverageAnalyzer {
  private rootPath: string;

  constructor(rootPath: string = process.cwd()) {
    this.rootPath = rootPath;
  }

  public async runCoverage(): Promise<ProjectCoverage> {
    logger.info('Running Jest to generate coverage summary...');
    
    try {
      // Run jest with json-summary reporter
      await execute('npx', [
        'jest',
        '--coverage',
        '--coverageReporters=json-summary',
        '--collectCoverage=true'
      ], { cwd: this.rootPath, silent: true });
    } catch (error: any) {
      // Jest often returns exit code 1 if tests fail, but coverage might still be generated
      logger.warn('Jest finished with errors, but we will check for coverage data.');
    }

    const summaryPath = path.join(this.rootPath, 'coverage', 'coverage-summary.json');
    if (!fs.existsSync(summaryPath)) {
      throw new Error(`Coverage summary not found at: ${summaryPath}. Ensure Jest is configured correctly.`);
    }

    const rawData = fs.readFileSync(summaryPath, 'utf-8');
    const coverageData = JSON.parse(rawData);
    logger.debug(`Raw coverage data: ${JSON.stringify(coverageData)}`);

    // Filter out the 'total' key and return the breakdown
    const projectCoverage: ProjectCoverage = {
      global: coverageData.total,
      files: { ...coverageData }
    };
    delete (projectCoverage.files as any).total;

    logger.success(`Overall coverage: ${projectCoverage.global.lines.pct}%`);
    return projectCoverage;
  }
}
