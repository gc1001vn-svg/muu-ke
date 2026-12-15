import { describe, expect, it } from 'vitest';
import { taoRng, tronSeed } from '../src/logic/rng';

describe('rng', () => {
  it('cùng seed → cùng dãy số', () => {
    const a = taoRng(42);
    const b = taoRng(42);
    for (let i = 0; i < 100; i++) expect(a.so()).toBe(b.so());
  });

  it('khác seed → khác dãy', () => {
    expect(taoRng(1).so()).not.toBe(taoRng(2).so());
  });

  it('nguyen nằm trong khoảng, có đủ hai đầu', () => {
    const r = taoRng(7);
    const thay = new Set<number>();
    for (let i = 0; i < 1000; i++) {
      const n = r.nguyen(3, 6);
      expect(n).toBeGreaterThanOrEqual(3);
      expect(n).toBeLessThanOrEqual(6);
      thay.add(n);
    }
    expect([...thay].sort()).toEqual([3, 4, 5, 6]);
  });

  it('tronSeed tất định và phân biệt tầng', () => {
    expect(tronSeed(5, 1)).toBe(tronSeed(5, 1));
    expect(tronSeed(5, 1)).not.toBe(tronSeed(5, 2));
  });
});
