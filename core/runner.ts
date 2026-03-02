import { execute } from '../utils/exec';
import { logger } from '../utils/logger';

export interface TestResult {
  success: boolean;
  error?: string;
}

export class TestRunner {
  private rootPath: string;

  constructor(rootPath: string = process.cwd()) {
    this.rootPath = rootPath;
  }

  public async runTest(testFilePath: string): Promise<TestResult> {
    logger.info(`Running test: ${testFilePath}`);

    try {
      // Run only the specific test file
      await execute('npx', [
        'jest',
        testFilePath,
        '--passWithNoTests',
        '--no-cache'
      ], { cwd: this.rootPath, silent: true });

      return { success: true };
    } catch (error: any) {
      // The error object from execa contains stdout/stderr
      const errorMessage = error.stderr || error.stdout || error.message;
      logger.warn(`Test failed: ${testFilePath}`);
      return {
        success: false,
        error: errorMessage
      };
    }
  }
}
