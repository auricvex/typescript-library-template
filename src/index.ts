/**
 * Core entry point. Runtime-agnostic: this module (and everything it
 * imports) must not import `node:` modules or touch DOM globals, so the
 * package works in Node, browsers, and edge runtimes alike. The boundary
 * is enforced by scripts/check-boundaries.mjs, because the shared
 * tsconfig includes the DOM lib for the ./browser entry and would
 * otherwise let `document` typecheck here.
 */

export type Formality = 'casual' | 'formal';

export interface Greeting {
  message: string;
  formality: Formality;
}

export type GreetErrorCode = 'empty-name' | 'name-too-long';

/**
 * Typed error with a machine-readable code. Callers switch on `code`,
 * never on message text. Messages never echo user input back.
 */
export class GreetError extends Error {
  readonly code: GreetErrorCode;

  constructor(code: GreetErrorCode, message: string) {
    super(message);
    this.name = 'GreetError';
    this.code = code;
  }
}

const MAX_NAME_LENGTH = 100;

/**
 * Greet someone by name.
 *
 * @throws {GreetError} `empty-name` if the name is blank after trimming,
 *   `name-too-long` if it exceeds 100 characters.
 */
export function greet(name: string, formality: Formality = 'casual'): Greeting {
  const trimmed = name.trim();
  if (trimmed.length === 0) {
    throw new GreetError('empty-name', 'Name must not be empty.');
  }
  if (trimmed.length > MAX_NAME_LENGTH) {
    throw new GreetError('name-too-long', `Name must be at most ${MAX_NAME_LENGTH} characters.`);
  }
  const message = formality === 'formal' ? `Good day, ${trimmed}.` : `Hello, ${trimmed}!`;
  return { message, formality };
}
