import fs from 'fs';
import OpenAI from 'openai';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { ProjectType, TargetFile } from '../types';
import { logger } from '../utils/logger';
import { FIX_PROMPT } from '../prompts/testPrompt';
import { TestRunner } from './runner';

export class LLMFixer {
  private openai?: OpenAI;
  private gemini?: any;
  private runner: TestRunner;
  private maxRetries: number = 3;

  constructor() {
    const openaiKey = process.env.OPENAI_API_KEY;
    const geminiKey = process.env.GEMINI_API_KEY;
    const modelName = process.env.GEMINI_MODEL || 'gemini-1.5-flash';

    if (geminiKey) {
      const genAI = new GoogleGenerativeAI(geminiKey);
      this.gemini = genAI.getGenerativeModel({ model: modelName });
    } else if (openaiKey) {
      this.openai = new OpenAI({ apiKey: openaiKey });
    } else {
      throw new Error('Neither OPENAI_API_KEY nor GEMINI_API_KEY found in .env file.');
    }
    this.runner = new TestRunner();
  }

  public async fixTest(target: TargetFile, testFilePath: string, error: string, projectType: ProjectType): Promise<boolean> {
    let currentError = error;
    let attempts = 0;

    while (attempts < this.maxRetries) {
      attempts++;
      logger.info(`Attempt ${attempts}/${this.maxRetries} to fix: ${testFilePath}`);

      const sourceContent = fs.readFileSync(target.path, 'utf-8');
      const testContent = fs.readFileSync(testFilePath, 'utf-8');

      const prompt = FIX_PROMPT
        .replace(/{{projectType}}/g, projectType)
        .replace(/{{source}}/g, sourceContent)
        .replace(/{{test}}/g, testContent)
        .replace(/{{error}}/g, currentError);

      try {
        let correctedCode = '';

        if (this.gemini) {
          const result = await this.gemini.generateContent(prompt);
          correctedCode = result.response.text();
        } else if (this.openai) {
          const response = await this.openai.chat.completions.create({
            model: 'gpt-4o',
            messages: [{ role: 'user', content: prompt }],
            temperature: 0.1,
          });
          correctedCode = response.choices[0]?.message?.content || '';
        }
        
        // Cleanup markdown backticks
        correctedCode = correctedCode.replace(/^```(?:typescript|javascript|ts|js)?\n/i, '');
        correctedCode = correctedCode.replace(/\n```$/i, '');

        // Overwrite the test file with the fix
        fs.writeFileSync(testFilePath, correctedCode);
        logger.debug(`Wrote corrected test code to: ${testFilePath}`);

        // Re-run the test
        const result = await this.runner.runTest(testFilePath);
        if (result.success) {
          logger.success(`Fixed test: ${testFilePath} passed on attempt ${attempts}!`);
          return true;
        } else {
          currentError = result.error || 'Test failed again with no specific error message.';
          logger.warn(`Fix attempt ${attempts} failed.`);
        }
      } catch (err: any) {
        logger.error(`Error during fix attempt ${attempts}: ${err.message}`);
      }
    }

    logger.error(`Could not fix test: ${testFilePath} after ${this.maxRetries} attempts.`);
    return false;
  }
}
