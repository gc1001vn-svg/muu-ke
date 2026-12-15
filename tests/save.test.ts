import { describe, expect, it } from 'vitest';
import { KHOA_LUU, docLuu, duLieuTrong, ghiLuu } from '../src/save';
import { taoVanMoi } from '../src/logic/levelgen';
import { apDung, oDiDuoc } from '../src/logic/rules';

function khoGia() {
  const m = new Map<string, string>();
  return {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
    m,
  };
}

describe('lưu / đọc', () => {
  it('chưa lưu gì → dữ liệu trống, chạm 2 lần bật sẵn', () => {
    const d = docLuu(khoGia());
    expect(d).toEqual(duLieuTrong());
    expect(d.caiDat.chamHaiLan).toBe(true);
  });

  it('lưu rồi đọc lại đúng nguyên ván, kể cả sau khi đi', () => {
    const kho = khoGia();
    let s = taoVanMoi(2026);
    s = apDung(s, { kieu: 'di', toi: oDiDuoc(s)[0] });
    ghiLuu({ ...duLieuTrong(), van: s, kyLuc: 15 }, kho);
    const d = docLuu(kho);
    expect(d.van).toEqual(s);
    expect(d.kyLuc).toBe(15);
  });

  it('dữ liệu hỏng → trống, không lỗi', () => {
    const kho = khoGia();
    kho.setItem(KHOA_LUU, '{không phải json');
    expect(docLuu(kho)).toEqual(duLieuTrong());
  });

  it('khác phiên bản dữ liệu → trống', () => {
    const kho = khoGia();
    kho.setItem(KHOA_LUU, JSON.stringify({ ...duLieuTrong(), phienBan: 999 }));
    expect(docLuu(kho).van).toBeNull();
  });

  it('bộ nhớ ném lỗi khi ghi → không làm sập game', () => {
    const kho = { getItem: () => null, setItem: () => { throw new Error('đầy'); } };
    expect(() => ghiLuu(duLieuTrong(), kho)).not.toThrow();
  });
});
