import { describe, expect, it } from 'vitest';
import { GreetError } from '../src/index.js';
import { greetFromEnv } from '../src/node/index.js';

describe('greetFromEnv', () => {
  it('greets GREET_NAME from the injected environment', () => {
    expect(greetFromEnv({ GREET_NAME: 'Ada' }).message).toBe('Hello, Ada!');
  });

  it('passes formality through', () => {
    expect(greetFromEnv({ GREET_NAME: 'Ada' }, 'formal').message).toBe('Good day, Ada.');
  });

  it('rejects a missing GREET_NAME', () => {
    expect(() => greetFromEnv({})).toThrowError(GreetError);
  });

  it('reads process.env by default', () => {
    const previous = process.env['GREET_NAME'];
    process.env['GREET_NAME'] = 'Grace';
    try {
      expect(greetFromEnv().message).toBe('Hello, Grace!');
    } finally {
      if (previous === undefined) delete process.env['GREET_NAME'];
      else process.env['GREET_NAME'] = previous;
    }
  });
});
