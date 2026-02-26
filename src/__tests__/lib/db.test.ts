import { describe, it, expect } from 'vitest';
import { generatePublicId, generateEditToken } from '@/lib/db';

describe('generatePublicId', () => {
  it('returns a string of default length 8', () => {
    const id = generatePublicId();
    expect(id).toHaveLength(8);
  });

  it('returns only alphanumeric characters', () => {
    const id = generatePublicId();
    expect(id).toMatch(/^[A-Za-z0-9]+$/);
  });

  it('respects custom length', () => {
    const id = generatePublicId(16);
    expect(id).toHaveLength(16);
  });

  it('generates unique IDs', () => {
    const ids = new Set(Array.from({ length: 100 }, () => generatePublicId()));
    expect(ids.size).toBe(100);
  });
});

describe('generateEditToken', () => {
  it('returns a valid UUID format', () => {
    const token = generateEditToken();
    expect(token).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/
    );
  });

  it('generates unique tokens', () => {
    const tokens = new Set(Array.from({ length: 100 }, () => generateEditToken()));
    expect(tokens.size).toBe(100);
  });
});
