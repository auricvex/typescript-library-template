/**
 * Browser entry point (`<package>/browser`). DOM-touching code lives
 * here, never in the core entry. Importing this module in Node is safe
 * (no top-level DOM access), but that only proves it loads; the
 * template ships no browser end-to-end tests.
 */

import type { Formality, Greeting } from '../index.js';
import { greet } from '../index.js';

export type { Formality, GreetErrorCode, Greeting } from '../index.js';
export { GreetError, greet } from '../index.js';

/** Structural minimum of a DOM element this entry writes into. */
export interface GreetTarget {
  textContent: string | null;
}

/**
 * Greet someone and write the message into a DOM element, e.g.
 * `greetInDocument('Ada', document.querySelector('#greeting'))` after
 * a null check, or any object with a writable `textContent`.
 */
export function greetInDocument(
  name: string,
  target: GreetTarget,
  formality: Formality = 'casual',
): Greeting {
  const greeting = greet(name, formality);
  target.textContent = greeting.message;
  return greeting;
}
