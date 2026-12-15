// Số ngẫu nhiên theo seed (mulberry32). Chỉ dùng khi sinh tầng, không dùng trong trận.

export interface Rng {
  /** Số thực trong [0, 1). */
  so(): number;
  /** Số nguyên trong [nho, lon] (gồm cả hai đầu). */
  nguyen(nho: number, lon: number): number;
  chon<T>(ds: readonly T[]): T;
  tron<T>(ds: readonly T[]): T[];
}

export function taoRng(seed: number): Rng {
  let a = seed >>> 0;
  const so = (): number => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const nguyen = (nho: number, lon: number) => nho + Math.floor(so() * (lon - nho + 1));
  return {
    so,
    nguyen,
    chon: (ds) => ds[Math.floor(so() * ds.length)],
    tron: (ds) => {
      const b = ds.slice();
      for (let i = b.length - 1; i > 0; i--) {
        const j = Math.floor(so() * (i + 1));
        [b[i], b[j]] = [b[j], b[i]];
      }
      return b;
    },
  };
}

/** Trộn nhiều số thành một seed 32 bit (để mỗi tầng có seed riêng). */
export function tronSeed(...cac: number[]): number {
  let h = 0x811c9dc5;
  for (const n of cac) {
    h ^= n >>> 0;
    h = Math.imul(h, 0x01000193) >>> 0;
    h ^= h >>> 13;
  }
  return h >>> 0;
}
