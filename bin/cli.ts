#!/usr/bin/env node
import { Command } from 'commander';
import { logger } from '../utils/logger';
import { Scanner } from '../core/scanner';
import { CoverageAnalyzer } from '../core/coverage';
import { TargetSelector } from '../core/selector';
import * as dotenv from 'dotenv';
import path from 'path';

dotenv.config();

const program = new Command();

program
  .name('auto-test-agent')
  .description('Autonomous test coverage expansion agent')
  .version('1.0.0');

program
  .option('--threshold <number>', 'Minimum coverage percentage', '50')
  .option('--max-files <number>', 'Limit file processing', '10')
  .option('--dry-run', 'Generate tests without running them', false)
  .option('--verbose', 'Detailed logs', false)
  .action(async (options) => {
    logger.info('🚀 Starting Autonomous Test Coverage Expansion Agent...');
    
    if (options.verbose) {
      process.env.DEBUG = 'true';
      logger.debug('Verbose mode enabled');
    }

    const threshold = parseInt(options.threshold, 10);
    const maxFiles = parseInt(options.maxFiles, 10);

    try {
      // Phase 2: Discovery & Analysis
      const scanner = new Scanner();
      const projectInfo = await scanner.scan();

      if (!projectInfo.hasJest) {
        logger.warn('Jest not found in project. Initializing Jest...');
        // Future: Optional auto-install
      }

      const analyzer = new CoverageAnalyzer();
      const coverage = await analyzer.runCoverage();

      const selector = new TargetSelector();
      const targets = selector.selectTargets(coverage, {
        threshold,
        maxFiles,
      });

      if (targets.length === 0) {
        logger.success('No targets identified. Coverage is above threshold!');
        return;
      }

      // Phase 3: LLM Integration (Planned)
      logger.info('Foundation established. Ready for Phase 3: LLM Test Generation.');
      
    } catch (error: any) {
      logger.error(`Fatal error: ${error.message}`);
      if (options.verbose && error.stack) {
        console.error(error.stack);
      }
      process.exit(1);
    }
  });

program.parse(process.argv);
