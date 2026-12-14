import { describe, expect, it } from 'vitest';
import { isAllowedOrigin } from './origins';

const allowList = 'https://lizhaozhen.github.io, http://localhost:*';

describe('isAllowedOrigin', () => {
  it('allows listed sites and any localhost port', () => {
    expect(isAllowedOrigin('https://lizhaozhen.github.io', allowList)).toBe(true);
    expect(isAllowedOrigin('http://localhost:5173', allowList)).toBe(true);
  });

  it('blocks everything else', () => {
    expect(isAllowedOrigin(null, allowList)).toBe(false);
    expect(isAllowedOrigin('https://evil.example', allowList)).toBe(false);
    expect(isAllowedOrigin('https://lizhaozhen.github.io.evil.example', allowList)).toBe(false);
    expect(isAllowedOrigin('http://localhost:5173.evil.example', allowList)).toBe(false);
    expect(isAllowedOrigin('http://localhost', allowList)).toBe(false);
  });
});
