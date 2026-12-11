import { describe, expect, it } from 'vitest';
import type { GreetTarget } from '../src/browser/index.js';
import { greetInDocument } from '../src/browser/index.js';

describe('greetInDocument', () => {
  it('writes the greeting into the target element', () => {
    const target: GreetTarget = { textContent: null };
    const greeting = greetInDocument('Ada', target);
    expect(target.textContent).toBe('Hello, Ada!');
    expect(greeting).toEqual({ message: 'Hello, Ada!', formality: 'casual' });
  });

  it('supports formal greetings', () => {
    const target: GreetTarget = { textContent: 'old' };
    greetInDocument('Ada', target, 'formal');
    expect(target.textContent).toBe('Good day, Ada.');
  });

  it('does not write when the name is invalid', () => {
    const target: GreetTarget = { textContent: 'old' };
    expect(() => greetInDocument('', target)).toThrowError();
    expect(target.textContent).toBe('old');
  });
});
