import { describe, it, expect } from 'vitest';

describe('Smoke Test', () => {
  it('should calculate 1 + 1 = 2', () => {
    const a = 1;
    const b = 1;
    expect(a + b).toEqual(2);
  });
});
