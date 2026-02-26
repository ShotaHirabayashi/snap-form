import { describe, it, expect } from 'vitest';
import { checkRateLimit } from '@/lib/rate-limit';

describe('checkRateLimit', () => {
  it('allows first request', () => {
    const result = checkRateLimit('test-ip-first-' + Date.now());
    expect(result.allowed).toBe(true);
    expect(result.remaining).toBe(9);
  });

  it('decrements remaining count', () => {
    const ip = 'test-ip-dec-' + Date.now();
    checkRateLimit(ip);
    const result = checkRateLimit(ip);
    expect(result.allowed).toBe(true);
    expect(result.remaining).toBe(8);
  });

  it('blocks after 10 requests', () => {
    const ip = 'test-ip-block-' + Date.now();
    for (let i = 0; i < 10; i++) {
      checkRateLimit(ip);
    }
    const result = checkRateLimit(ip);
    expect(result.allowed).toBe(false);
    expect(result.remaining).toBe(0);
  });
});
