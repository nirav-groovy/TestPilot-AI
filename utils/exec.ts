import execa from 'execa';
import { logger } from './logger';

export interface ExecOptions {
  cwd?: string;
  env?: NodeJS.ProcessEnv;
  silent?: boolean;
}

export const execute = async (
  command: string,
  args: string[] = [],
  options: ExecOptions = {}
) => {
  const { silent = false, ...execaOptions } = options;

  if (!silent) {
    logger.debug(`Executing: ${command} ${args.join(' ')}`);
  }

  try {
    const result = await execa(command, args, {
      ...execaOptions,
      preferLocal: true,
    });
    return result;
  } catch (error: any) {
    if (!silent) {
      logger.error(`Command failed: ${command} ${args.join(' ')}`);
      logger.debug(`Error: ${error.message}`);
    }
    throw error;
  }
};
