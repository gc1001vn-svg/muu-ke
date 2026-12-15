// Thử thách hằng ngày và tầng tập.
import { type Hex, khoa, tatCaO } from './hex';
import { lapKeHoach } from './enemies';
import { taoVanMoi } from './levelgen';
import { BAN_KINH, type Dich, type LoaiO, type TrangThai } from './state';

/** Seed của ngày theo giờ máy: YYYYMMDD (vd 20261215). */
export function seedNgay(ngay: Date): number {
  return ngay.getFullYear() * 10000 + (ngay.getMonth() + 1) * 100 + ngay.getDate();
}

/** "15/12" từ seed ngày. */
export const tenNgay = (seed: number): string => `${seed % 100}/${Math.floor(seed / 100) % 100}`;

export function vanNgay(ngay: Date): TrangThai {
  return { ...taoVanMoi(seedNgay(ngay)), loaiVan: 'ngay' };
}

/**
 * Tầng tập cố định: lính kiếm đứng trên miệng vực (đẩy là rơi), cung thủ phía xa (né tên, ném giáo).
 * Xuống cầu thang là xong.
 */
export function vanTap(): TrangThai {
  const o: Record<string, LoaiO> = {};
  for (const h of tatCaO(BAN_KINH)) o[khoa(h)] = 'dat';
  for (const v of ['0,0', '2,-2', '-2,1', '3,1', '-3,-1']) o[v] = 'vuc';
  o['0,-4'] = 'cauThang';
  const d = (id: number, loai: Dich['loai'], vi: Hex): Dich => ({ id, loai, vi, mau: 1, bao: null, hoiChieu: 0 });
  const s: TrangThai = {
    ...taoVanMoi(1),
    o,
    nguoiChoi: { vi: { q: 0, r: 2 }, mau: 3, mauToiDa: 3, giao: null },
    dich: [d(1, 'kiem', { q: 0, r: 1 }), d(2, 'cung', { q: 0, r: -2 })],
    bom: [],
    loaiVan: 'tap',
  };
  for (const x of s.dich) x.bao = lapKeHoach(s, x);
  return s;
}
