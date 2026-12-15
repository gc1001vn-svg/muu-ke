import { describe, expect, it } from 'vitest';
import { apDung, kiemHanhDong, oDiDuoc } from '../src/logic/rules';
import { taoTang, taoVanMoi } from '../src/logic/levelgen';
import { type Hex, hex, khoa, langGieng, tatCaO } from '../src/logic/hex';
import type { LoaiO, TrangThai } from '../src/logic/state';

/** Tìm đường (BFS) từ chỗ người chơi tới `dich`, không gồm ô đầu. */
function duongNganNhat(s: TrangThai, dich: Hex): Hex[] {
  const truoc = new Map<string, Hex | null>([[khoa(s.nguoiChoi.vi), null]]);
  const hang: Hex[] = [s.nguoiChoi.vi];
  while (hang.length) {
    const h = hang.shift()!;
    if (khoa(h) === khoa(dich)) break;
    for (const n of langGieng(h)) {
      const l = s.o[khoa(n)];
      if (!l || l === 'vuc' || truoc.has(khoa(n))) continue;
      truoc.set(khoa(n), h);
      hang.push(n);
    }
  }
  const duong: Hex[] = [];
  for (let h: Hex | null | undefined = dich; h && truoc.get(khoa(h)) !== null; h = truoc.get(khoa(h))) duong.unshift(h);
  return duong;
}

/** Bàn toàn đất, người chơi ở giữa, cầu thang ở (4,0), vực ở (-1,0). */
function banThu(): TrangThai {
  const o: Record<string, LoaiO> = {};
  for (const h of tatCaO(4)) o[khoa(h)] = 'dat';
  o['4,0'] = 'cauThang';
  o['-1,0'] = 'vuc';
  return {
    seed: 1, tang: 1, o, luot: 0, ketQua: 'dangChoi',
    nguoiChoi: { vi: hex(0, 0), mau: 3, mauToiDa: 3 },
  };
}

describe('đi', () => {
  it('đi sang ô kề trống', () => {
    const s = banThu();
    const m = apDung(s, { kieu: 'di', toi: hex(1, 0) });
    expect(m.nguoiChoi.vi).toEqual(hex(1, 0));
    expect(m.luot).toBe(1);
  });

  it('không sửa trạng thái cũ (hàm thuần)', () => {
    const s = banThu();
    const chup = JSON.stringify(s);
    apDung(s, { kieu: 'di', toi: hex(1, 0) });
    expect(JSON.stringify(s)).toBe(chup);
  });

  it('không đi vào vực', () => {
    const s = banThu();
    expect(kiemHanhDong(s, { kieu: 'di', toi: hex(-1, 0) }).hopLe).toBe(false);
    expect(apDung(s, { kieu: 'di', toi: hex(-1, 0) })).toBe(s);
  });

  it('không đi xa quá 1 ô', () => {
    const s = banThu();
    expect(kiemHanhDong(s, { kieu: 'di', toi: hex(2, 0) }).hopLe).toBe(false);
  });

  it('không đi ra ngoài bàn', () => {
    const s = { ...banThu(), nguoiChoi: { vi: hex(4, -4), mau: 3, mauToiDa: 3 } };
    expect(kiemHanhDong(s, { kieu: 'di', toi: hex(5, -4) }).hopLe).toBe(false);
  });

  it('không đứng yên tại chỗ', () => {
    const s = banThu();
    expect(kiemHanhDong(s, { kieu: 'di', toi: hex(0, 0) }).hopLe).toBe(false);
  });

  it('oDiDuoc: 6 láng giềng trừ vực', () => {
    const ds = oDiDuoc(banThu());
    expect(ds).toHaveLength(5);
    expect(ds.some((h) => khoa(h) === '-1,0')).toBe(false);
  });
});

describe('cầu thang', () => {
  it('đi vào cầu thang → sang tầng 2, bàn sinh theo seed, giữ máu', () => {
    const s = { ...banThu(), nguoiChoi: { vi: hex(3, 0), mau: 2, mauToiDa: 3 }, luot: 7 };
    const m = apDung(s, { kieu: 'di', toi: hex(4, 0) });
    const t2 = taoTang(1, 2);
    expect(m.tang).toBe(2);
    expect(m.o).toEqual(t2.o);
    expect(m.nguoiChoi.vi).toEqual(t2.batDau);
    expect(m.nguoiChoi.mau).toBe(2);
    expect(m.luot).toBe(0);
  });

  it('qua tầng 8 → thắng, không đi tiếp được', () => {
    const s = { ...banThu(), tang: 8, nguoiChoi: { vi: hex(3, 0), mau: 3, mauToiDa: 3 } };
    const m = apDung(s, { kieu: 'di', toi: hex(4, 0) });
    expect(m.ketQua).toBe('thang');
    expect(kiemHanhDong(m, { kieu: 'di', toi: hex(3, 0) }).hopLe).toBe(false);
  });

  it('ván thật: đi theo đường ngắn nhất tới cầu thang là qua tầng 2', () => {
    for (const seed of [77, 2026, 31337]) {
      let s = taoVanMoi(seed);
      for (const buoc of duongNganNhat(s, taoTang(seed, 1).cauThang)) {
        expect(kiemHanhDong(s, { kieu: 'di', toi: buoc }).hopLe).toBe(true);
        s = apDung(s, { kieu: 'di', toi: buoc });
      }
      expect(s.tang).toBe(2);
      expect(s.nguoiChoi.vi).toEqual(taoTang(seed, 2).batDau);
    }
  });
});
