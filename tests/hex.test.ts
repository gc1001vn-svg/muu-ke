import { describe, expect, it } from 'vitest';
import {
  HUONG, duongThang, hex, hexRaPixel, huongToi, khoangCach, langGieng, pixelRaHex, tatCaO, trongBan,
} from '../src/logic/hex';

describe('hex', () => {
  it('bàn bán kính 4 có 61 ô, không trùng', () => {
    const o = tatCaO(4);
    expect(o).toHaveLength(61);
    expect(new Set(o.map((h) => `${h.q},${h.r}`)).size).toBe(61);
    expect(o.every((h) => trongBan(h, 4))).toBe(true);
  });

  it('mỗi ô có 6 láng giềng, đều cách 1', () => {
    const g = langGieng(hex(2, -1));
    expect(g).toHaveLength(6);
    expect(new Set(g.map((h) => `${h.q},${h.r}`)).size).toBe(6);
    for (const n of g) expect(khoangCach(n, hex(2, -1))).toBe(1);
  });

  it('khoảng cách', () => {
    expect(khoangCach(hex(0, 0), hex(0, 0))).toBe(0);
    expect(khoangCach(hex(0, 0), hex(3, -1))).toBe(3);
    expect(khoangCach(hex(-4, 0), hex(4, 0))).toBe(8);
    expect(khoangCach(hex(-2, 4), hex(2, -4))).toBe(8);
  });

  it('6 hướng ngược nhau từng cặp', () => {
    for (let i = 0; i < 3; i++) {
      expect(HUONG[i].q + HUONG[i + 3].q).toBe(0);
      expect(HUONG[i].r + HUONG[i + 3].r).toBe(0);
    }
  });

  it('đường thẳng', () => {
    expect(duongThang(hex(0, 0), 0, 3)).toEqual([hex(1, 0), hex(2, 0), hex(3, 0)]);
    expect(duongThang(hex(1, 1), 4, 2)).toEqual([hex(1, 0), hex(1, -1)]);
  });

  it('huongToi: thẳng hàng trả hướng, không thẳng hàng trả -1', () => {
    expect(huongToi(hex(0, 0), hex(3, 0))).toBe(0);
    expect(huongToi(hex(0, 0), hex(-2, 2))).toBe(2);
    expect(huongToi(hex(0, 0), hex(2, -2))).toBe(5);
    expect(huongToi(hex(0, 0), hex(2, 1))).toBe(-1);
    expect(huongToi(hex(1, 1), hex(1, 1))).toBe(-1);
  });

  it('pixel ↔ hex: tâm ô quay về đúng ô, chạm lệch tâm vẫn đúng ô', () => {
    for (const h of tatCaO(4)) {
      const p = hexRaPixel(h, 30);
      expect(pixelRaHex(p.x, p.y, 30)).toEqual(h);
      expect(pixelRaHex(p.x + 12, p.y - 10, 30)).toEqual(h);
    }
  });
});
