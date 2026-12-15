import type { Hex } from './hex';

export const BAN_KINH = 4; // 61 ô
export const SO_TANG = 8;
export const MAU_KHOI_DAU = 3;
export const MAU_TOI_DA = 5;

export type LoaiO = 'dat' | 'vuc' | 'cauThang';

export interface NguoiChoi {
  vi: Hex;
  mau: number;
  mauToiDa: number;
}

export interface TrangThai {
  seed: number;
  tang: number; // 1..SO_TANG
  /** Loại từng ô, khoá "q,r". Ô không có khoá = ngoài bàn. */
  o: Record<string, LoaiO>;
  nguoiChoi: NguoiChoi;
  luot: number; // số hành động trong tầng
  ketQua: 'dangChoi' | 'thang' | 'thua';
}

export type HanhDong = { kieu: 'di'; toi: Hex };
