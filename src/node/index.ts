/**
 * Node.js entry point (`<package>/node`). Platform-specific code lives
 * here, never in the core entry.
 */
import { env } from 'node:process';
import type { Formality, Greeting } from '../index.js';
import { greet } from '../index.js';

export type { Formality, GreetErrorCode, Greeting } from '../index.js';
export { GreetError, greet } from '../index.js';

/**
 * Greet the name from the `GREET_NAME` environment variable.
 * The environment is injectable for tests.
 *
 * @throws {GreetError} `empty-name` if `GREET_NAME` is unset or blank.
 */
export function greetFromEnv(
  environment: Record<string, string | undefined> = env,
  formality: Formality = 'casual',
): Greeting {
  return greet(environment['GREET_NAME'] ?? '', formality);
}
