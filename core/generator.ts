import fs from 'fs';
import path from 'path';
import OpenAI from 'openai';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { ProjectType, TargetFile } from '../types';
import { logger } from '../utils/logger';
import { GENERATION_PROMPT } from '../prompts/testPrompt';

export class LLMGenerator {
  private openai?: OpenAI;
  private gemini?: any;

  constructor() {
    const openaiKey = process.env.OPENAI_API_KEY;
    const geminiKey = process.env.GEMINI_API_KEY;
    const modelName = process.env.GEMINI_MODEL || 'gemini-1.5-flash';

    if (geminiKey) {
      const genAI = new GoogleGenerativeAI(geminiKey);
      // Using the model name from env or defaulting to flash
      this.gemini = genAI.getGenerativeModel({ model: modelName });
      logger.debug(`Using Gemini LLM provider with model: ${modelName}`);
    } else if (openaiKey) {
      this.openai = new OpenAI({ apiKey: openaiKey });
      logger.debug('Using OpenAI LLM provider.');
    } else {
      throw new Error('Neither OPENAI_API_KEY nor GEMINI_API_KEY found in .env file.');
    }
  }

  public async generateTest(target: TargetFile, projectType: ProjectType): Promise<string> {
    logger.info(`Generating test for: ${target.path}`);

    const fileContent = fs.readFileSync(target.path, 'utf-8');
    const prompt = GENERATION_PROMPT
      .replace(/{{projectType}}/g, projectType)
      .replace(/{{filePath}}/g, target.path)
      .replace(/{{fileContent}}/g, fileContent);

    try {
      let testCode = '';

      if (this.gemini) {
        const result = await this.gemini.generateContent(prompt);
        testCode = result.response.text();
      } else if (this.openai) {
        const response = await this.openai.chat.completions.create({
          model: 'gpt-4o',
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.1,
        });
        testCode = response.choices[0]?.message?.content || '';
      }
      
      // Cleanup markdown backticks
      testCode = testCode.replace(/^```(?:typescript|javascript|ts|js)?\n/i, '');
      testCode = testCode.replace(/\n```$/i, '');

      const testFilePath = this.getTestFilePath(target.path, projectType);
      fs.writeFileSync(testFilePath, testCode);
      
      logger.success(`Generated test at: ${testFilePath}`);
      return testFilePath;
    } catch (error: any) {
      logger.error(`LLM Generation failed for ${target.path}: ${error.message}`);
      if (error.message.includes('404')) {
        logger.warn('Hint: Try changing GEMINI_MODEL in your .env to "gemini-1.5-pro" or "gemini-1.5-flash-latest"');
      }
      throw error;
    }
  }

  private getTestFilePath(sourcePath: string, projectType: ProjectType): string {
    const ext = path.extname(sourcePath);
    const base = sourcePath.substring(0, sourcePath.length - ext.length);
    const testExt = projectType === 'ts' ? '.test.ts' : '.test.js';
    return `${base}${testExt}`;
  }
}
