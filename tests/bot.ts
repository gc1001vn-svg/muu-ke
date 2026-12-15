// Người chơi máy đơn giản (nhìn trước 1 lượt) — dùng để thử cả ván và đo độ khó.
import { apDung, kiemHanhDong, mucNemDuoc, oLuotDuoc } from '../src/logic/rules';
import { HUONG, cong, khoangCach } from '../src/logic/hex';
import type { HanhDong, TrangThai } from '../src/logic/state';

export function cacNuoc(s: TrangThai): HanhDong[] {
  if (s.choChon) return s.choChon.map((nangCap) => ({ kieu: 'chon', nangCap }));
  const ke = HUONG.map((d) => cong(s.nguoiChoi.vi, d));
  return [
    ...ke.map((toi) => ({ kieu: 'di', toi }) as HanhDong),
    ...ke.map((muc) => ({ kieu: 'day', muc }) as HanhDong),
    ...mucNemDuoc(s).map((muc) => ({ kieu: 'nem', muc }) as HanhDong),
    ...oLuotDuoc(s).map((toi) => ({ kieu: 'luot', toi }) as HanhDong),
  ].filter((a) => kiemHanhDong(s, a).hopLe);
}

export function chonNuoc(s: TrangThai, daQua: Map<string, number> = new Map()): HanhDong | null {
  const ds = cacNuoc(s);
  if (!ds.length && kiemHanhDong(s, { kieu: 'cho' }).hopLe) return { kieu: 'cho' };
  if (!ds.length) return null;
  if (s.choChon) return ds[0];
  const ct = Object.keys(s.o).find((k) => s.o[k] === 'cauThang')!.split(',').map(Number);
  let tot: HanhDong = ds[0];
  let max = -Infinity;
  for (const a of ds) {
    const m = apDung(s, a);
    let d = 0;
    if (m.ketQua === 'thua') d -= 1e6;
    if (m.tang > s.tang || m.ketQua === 'thang') d += s.dich.length === 0 ? 500 : 50 - 60 * (s.nguoiChoi.mauToiDa - s.nguoiChoi.mau === 0 ? 1 : 0);
    d -= 100 * (s.nguoiChoi.mau - m.nguoiChoi.mau);
    d += 40 * (m.soDichGiet - s.soDichGiet);
    if (m.tang === s.tang) {
      d -= 2 * khoangCach(m.nguoiChoi.vi, { q: ct[0], r: ct[1] });
      if (m.nguoiChoi.giao) d -= 3 + khoangCach(m.nguoiChoi.vi, m.nguoiChoi.giao);
      if (m.bom.some((b) => khoangCach(b.vi, m.nguoiChoi.vi) <= 1)) d -= 30;
      d -= 4 * (daQua.get(`${m.tang}:${m.nguoiChoi.vi.q},${m.nguoiChoi.vi.r}`) ?? 0); // tránh đi vòng vòng
    }
    if (d > max) {
      max = d;
      tot = a;
    }
  }
  return tot;
}

/** Chơi trọn một ván từ trạng thái `s0`, gọi `kiem` sau mỗi nước. */
export function choiVanTu(s0: TrangThai, kiem?: (s: TrangThai) => void, gioiHan = 600): TrangThai {
  let s = s0;
  const daQua = new Map<string, number>();
  for (let i = 0; i < gioiHan && s.ketQua === 'dangChoi'; i++) {
    const a = chonNuoc(s, daQua);
    if (!a) break;
    s = apDung(s, a);
    const k = `${s.tang}:${s.nguoiChoi.vi.q},${s.nguoiChoi.vi.r}`;
    daQua.set(k, (daQua.get(k) ?? 0) + 1);
    kiem?.(s);
  }
  return s;
}

