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

/** Loại địch. M4 thêm 'bom' và 'khien'. */
export type LoaiDich = 'kiem' | 'cung';

/**
 * Đòn đã báo trước. Hướng tính từ chỗ địch đang đứng lúc ra đòn:
 * địch bị đẩy đi thì đòn đi theo nó (ô đỏ dời theo).
 */
export type DonBao =
  | { kieu: 'chem'; huong: number } // đánh ô kề theo hướng
  | { kieu: 'ban'; huong: number; tam: number }; // bắn theo đường thẳng, trúng đơn vị đầu tiên

export interface Dich {
  id: number; // ra đòn theo id tăng dần
  loai: LoaiDich;
  vi: Hex;
  mau: number;
  bao: DonBao | null;
}

export interface TrangThai {
  seed: number;
  tang: number; // 1..SO_TANG
  /** Loại từng ô, khoá "q,r". Ô không có khoá = ngoài bàn. */
  o: Record<string, LoaiO>;
  nguoiChoi: NguoiChoi;
  dich: Dich[]; // luôn xếp theo id tăng dần
  soDichGiet: number;
  luot: number; // số hành động trong tầng
  ketQua: 'dangChoi' | 'thang' | 'thua';
}

export type HanhDong =
  | { kieu: 'di'; toi: Hex }
  | { kieu: 'day'; muc: Hex }; // đẩy địch đứng ở ô kề `muc`
