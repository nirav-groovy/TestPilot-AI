import fs from 'fs';
import path from 'path';
import { ProjectInfo, ProjectType } from '../types';
import { logger } from '../utils/logger';

export class Scanner {
  private rootPath: string;

  constructor(rootPath: string = process.cwd()) {
    this.rootPath = rootPath;
  }

  public async scan(): Promise<ProjectInfo> {
    logger.info(`Scanning directory: ${this.rootPath}`);

    const hasPackageJson = fs.existsSync(path.join(this.rootPath, 'package.json'));
    if (!hasPackageJson) {
      throw new Error('No package.json found. Is this a Node.js project?');
    }

    const projectType = this.detectProjectType();
    const hasJest = this.detectJest();

    return {
      projectType,
      hasJest,
      rootPath: this.rootPath,
    };
  }

  private detectProjectType(): ProjectType {
    const hasTsConfig = fs.existsSync(path.join(this.rootPath, 'tsconfig.json'));
    const projectType: ProjectType = hasTsConfig ? 'ts' : 'js';
    logger.debug(`Project type detected: ${projectType}`);
    return projectType;
  }

  private detectJest(): boolean {
    const packageJsonPath = path.join(this.rootPath, 'package.json');
    const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf-8'));

    const deps = {
      ...packageJson.dependencies,
      ...packageJson.devDependencies,
    };

    const hasJest = !!deps['jest'];
    logger.debug(`Jest detected: ${hasJest}`);
    return hasJest;
  }
}
