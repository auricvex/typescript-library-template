import { describe, expect, it } from 'vitest';
import { GreetError, greet } from '../src/index.js';

describe('greet', () => {
  it('greets casually by default', () => {
    expect(greet('Ada')).toEqual({ message: 'Hello, Ada!', formality: 'casual' });
  });

  it('greets formally on request', () => {
    expect(greet('Ada', 'formal')).toEqual({
      message: 'Good day, Ada.',
      formality: 'formal',
    });
  });

  it('trims surrounding whitespace', () => {
    expect(greet('  Ada  ').message).toBe('Hello, Ada!');
  });

  it('rejects an empty name with a typed error', () => {
    try {
      greet('   ');
      expect.unreachable();
    } catch (error) {
      expect(error).toBeInstanceOf(GreetError);
      expect((error as GreetError).code).toBe('empty-name');
    }
  });

  it('rejects an over-long name without echoing it', () => {
    const name = 'x'.repeat(101);
    try {
      greet(name);
      expect.unreachable();
    } catch (error) {
      expect(error).toBeInstanceOf(GreetError);
      expect((error as GreetError).code).toBe('name-too-long');
      expect((error as GreetError).message).not.toContain(name);
    }
  });

  it('accepts a name at the length limit', () => {
    expect(greet('x'.repeat(100)).message).toContain('Hello,');
  });
});
