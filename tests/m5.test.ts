import { describe, expect, it } from 'vitest';
import { seedNgay, tenNgay, vanNgay, vanTap } from '../src/logic/modes';
import { coDuong, taoVanMoi } from '../src/logic/levelgen';
import { apDung } from '../src/logic/rules';
import { khoa } from '../src/logic/hex';
import { docLuu, duLieuTrong, ghiLuu } from '../src/save';
import { h } from './tro-giup';

describe('Thử thách hằng ngày', () => {
  it('seed = YYYYMMDD theo giờ máy', () => {
    expect(seedNgay(new Date(2026, 11, 15, 23, 59))).toBe(20261215);
    expect(seedNgay(new Date(2027, 0, 1, 0, 0))).toBe(20270101);
    expect(tenNgay(20261215)).toBe('15/12');
  });
  it('cùng ngày → cùng bàn; khác ngày → khác bàn', () => {
    const a = vanNgay(new Date(2026, 11, 15, 8));
    const b = vanNgay(new Date(2026, 11, 15, 22));
    expect(a).toEqual(b);
    expect(a.o).toEqual(taoVanMoi(20261215).o);
    expect(a.loaiVan).toBe('ngay');
    expect(vanNgay(new Date(2026, 11, 16)).o).not.toEqual(a.o);
  });
});

describe('Tầng tập', () => {
  it('bàn hợp lệ: có đường tới cầu thang, địch đứng trên đất, lính kiếm báo chém ngay', () => {
    const s = vanTap();
    const ct = h(0, -4);
    expect(coDuong(s.o, s.nguoiChoi.vi, ct)).toBe(true);
    for (const d of s.dich) expect(s.o[khoa(d.vi)]).toBe('dat');
    expect(s.dich[0].bao).toEqual({ kieu: 'chem', huong: 1 });
  });
  it('đẩy lính kiếm → rơi vực; cung thủ sau đó báo bắn', () => {
    const m = apDung(vanTap(), { kieu: 'day', muc: h(0, 1) });
    expect(m.soDichGiet).toBe(1);
    expect(m.nguoiChoi.mau).toBe(3);
    expect(m.dich[0]).toMatchObject({ loai: 'cung', bao: { kieu: 'ban', huong: 1 } });
  });
  it('xuống cầu thang là xong bài (thắng), không sang tầng 2', () => {
    const s = { ...vanTap(), dich: [], nguoiChoi: { ...vanTap().nguoiChoi, vi: h(0, -3) } };
    const m = apDung(s, { kieu: 'di', toi: h(0, -4) });
    expect(m.ketQua).toBe('thang');
    expect(m.tang).toBe(1);
  });
});

describe('Cài đặt và kỷ lục ngày được lưu', () => {
  it('tắt chạm 2 lần, kỷ lục ngày → đọc lại đúng', () => {
    const m = new Map<string, string>();
    const kho = { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
    ghiLuu({ ...duLieuTrong(), caiDat: { chamHaiLan: false }, kyLucNgay: { ngay: 20261215, diem: 42 } }, kho);
    const d = docLuu(kho);
    expect(d.caiDat.chamHaiLan).toBe(false);
    expect(d.kyLucNgay).toEqual({ ngay: 20261215, diem: 42 });
  });
});
