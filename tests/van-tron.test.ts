import { describe, expect, it } from 'vitest';
import { taoVanMoi } from '../src/logic/levelgen';
import { tinhDiem } from '../src/logic/rules';
import { khoa } from '../src/logic/hex';
import { MAU_TOI_DA, type TrangThai } from '../src/logic/state';
import { choiVanTu } from './bot';

function batBien(s: TrangThai): void {
  const cho = [s.nguoiChoi.vi, ...s.dich.map((d) => d.vi)].map(khoa);
  expect(new Set(cho).size).toBe(cho.length);
  for (const d of s.dich) {
    expect(s.o[khoa(d.vi)]).not.toBe('vuc');
    expect(d.mau).toBeGreaterThan(0);
  }
  expect(s.nguoiChoi.mau).toBeLessThanOrEqual(s.nguoiChoi.mauToiDa);
  expect(s.nguoiChoi.mauToiDa).toBeLessThanOrEqual(MAU_TOI_DA);
  if (s.nguoiChoi.giao) expect(s.o[khoa(s.nguoiChoi.giao)]).toBeDefined();
  expect(s.dich.map((d) => d.id)).toEqual([...s.dich.map((d) => d.id)].sort((a, b) => a - b));
}

describe('chơi trọn ván (người chơi máy)', () => {
  it('40 ván: giữ đúng bất biến, chạy lại ra y hệt, gần như ván nào cũng kết thúc', () => {
    const ket: string[] = [];
    let thang = 0;
    let dangDo = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const s = choiVanTu(taoVanMoi(seed), batBien);
      // Người chơi máy đôi khi né mãi không chịu xuống cầu thang (lỗi của nó, không phải luật).
      if (s.ketQua === 'dangChoi') dangDo++;
      if (s.ketQua === 'thang') thang++;
      ket.push(`${s.ketQua}:${s.tang}:${tinhDiem(s)}`);
    }
    const lai = Array.from({ length: 10 }, (_, i) => choiVanTu(taoVanMoi(i + 1)))
      .map((s) => `${s.ketQua}:${s.tang}:${tinhDiem(s)}`);
    expect(lai).toEqual(ket.slice(0, 10));
    expect(dangDo).toBeLessThanOrEqual(2);
    console.log(`Người chơi máy: thắng ${thang}/40, chưa xong ${dangDo}`);
  }, 60_000);
});
