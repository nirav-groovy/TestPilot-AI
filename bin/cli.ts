#!/usr/bin/env node
import { Command } from 'commander';
import { logger } from '../utils/logger';
import { Scanner } from '../core/scanner';
import { CoverageAnalyzer } from '../core/coverage';
import { TargetSelector } from '../core/selector';
import { LLMGenerator } from '../core/generator';
import { TestRunner } from '../core/runner';
import { LLMFixer } from '../core/fixer';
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

      const analyzer = new CoverageAnalyzer();
      const initialCoverage = await analyzer.runCoverage();

      const selector = new TargetSelector();
      const targets = selector.selectTargets(initialCoverage, {
        threshold,
        maxFiles,
      });

      if (targets.length === 0) {
        logger.success('No targets identified. Coverage is above threshold!');
        return;
      }

      const generator = new LLMGenerator();
      const runner = new TestRunner();
      const fixer = new LLMFixer();

      let processedCount = 0;
      let successCount = 0;
      let fixedCount = 0;

      for (const target of targets) {
        processedCount++;
        logger.info(`[${processedCount}/${targets.length}] Processing: ${target.path}`);

        // Phase 3: LLM Test Generation
        const testFilePath = await generator.generateTest(target, projectInfo.projectType);

        if (options.dryRun) {
          logger.info('Dry run: Skipping execution.');
          continue;
        }

        // Phase 4: Execution & Fixing
        const result = await runner.runTest(testFilePath);

        if (result.success) {
          logger.success(`Test passed: ${testFilePath}`);
          successCount++;
        } else {
          logger.info(`Initiating self-healing for: ${testFilePath}`);
          const fixed = await fixer.fixTest(target, testFilePath, result.error || '', projectInfo.projectType);
          if (fixed) {
            successCount++;
            fixedCount++;
          }
        }
      }

      logger.success('Processing complete.');
      logger.info(`Files Processed: ${processedCount}`);
      logger.info(`Tests Passed: ${successCount} (${fixedCount} auto-fixed)`);

      // Phase 5: Reporting (Planned)
      const finalCoverage = await analyzer.runCoverage();
      logger.info(`Coverage Delta: ${initialCoverage.global.lines.pct}% -> ${finalCoverage.global.lines.pct}%`);
      
    } catch (error: any) {
      logger.error(`Fatal error: ${error.message}`);
      if (options.verbose && error.stack) {
        console.error(error.stack);
      }
      process.exit(1);
    }
  });

program.parse(process.argv);
