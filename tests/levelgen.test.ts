import { describe, expect, it } from 'vitest';
import { coDuong, taoTang, taoVanMoi } from '../src/logic/levelgen';
import { khoa, khoangCach, langGieng } from '../src/logic/hex';

describe('sinh tầng', () => {
  it('cùng seed và tầng → cùng bàn', () => {
    expect(taoTang(20261215, 3)).toEqual(taoTang(20261215, 3));
  });

  it('khác seed → khác bàn', () => {
    expect(taoTang(1, 1)).not.toEqual(taoTang(2, 1));
  });

  it('500 bàn: luôn có đường tới cầu thang, 3–6 vực, đúng 1 cầu thang', () => {
    for (let seed = 1; seed <= 500; seed++) {
      const t = taoTang(seed, (seed % 8) + 1);
      const loai = Object.values(t.o);
      expect(loai).toHaveLength(61);
      const soVuc = loai.filter((l) => l === 'vuc').length;
      expect(soVuc).toBeGreaterThanOrEqual(3);
      expect(soVuc).toBeLessThanOrEqual(6);
      expect(loai.filter((l) => l === 'cauThang')).toHaveLength(1);
      expect(t.o[khoa(t.cauThang)]).toBe('cauThang');
      expect(t.o[khoa(t.batDau)]).toBe('dat');
      expect(coDuong(t.o, t.batDau, t.cauThang)).toBe(true);
      expect(khoangCach(t.batDau, t.cauThang)).toBeGreaterThanOrEqual(6);
      for (const n of langGieng(t.batDau)) expect(t.o[khoa(n)]).not.toBe('vuc');
    }
  });

  it('coDuong phát hiện đường bị vực chặn', () => {
    const t = taoTang(9, 1);
    const o = { ...t.o };
    for (const n of langGieng(t.cauThang)) if (o[khoa(n)]) o[khoa(n)] = 'vuc';
    expect(coDuong(o, t.batDau, t.cauThang)).toBe(false);
  });

  it('ván mới: tầng 1, máu 3/3, đứng ở ô bắt đầu', () => {
    const s = taoVanMoi(123);
    expect(s.tang).toBe(1);
    expect(s.nguoiChoi.mau).toBe(3);
    expect(s.nguoiChoi.mauToiDa).toBe(3);
    expect(s.nguoiChoi.vi).toEqual(taoTang(123, 1).batDau);
    expect(s.ketQua).toBe('dangChoi');
  });
});
