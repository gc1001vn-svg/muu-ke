import type { Hex } from './hex';

export const BAN_KINH = 4; // 61 ô
export const SO_TANG = 8;
export const MAU_KHOI_DAU = 3;
export const MAU_TOI_DA = 5;
export const TAM_GIAO = 3;

export type LoaiO = 'dat' | 'vuc' | 'cauThang';

export interface NguoiChoi {
  vi: Hex;
  mau: number;
  mauToiDa: number;
  /** Chỗ giáo đang nằm trên bàn; null = đang cầm trên tay. */
  giao: Hex | null;
}

export type LoaiDich = 'kiem' | 'cung' | 'bom' | 'khien';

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
  /** Lính bom: còn bao nhiêu lượt nữa mới ném được (0 = ném được). */
  hoiChieu: number;
}

/** Bom nằm trên bàn. Mỗi bước 3 đếm lùi 1; về 0 thì nổ. */
export interface Bom {
  vi: Hex;
  hen: number; // còn bao nhiêu lượt địch nữa thì nổ
}

export type LoaiNangCap = 'mauToiDa' | 'hoiDay' | 'tamGiao' | 'dayManh' | 'luot' | 'giap';

/** Những thứ tính lại mỗi tầng. */
export interface TangNay {
  daLuot: boolean;
  giapCon: boolean;
  daHoanTac: boolean;
}

export interface TrangThai {
  seed: number;
  tang: number; // 1..SO_TANG
  /** Loại từng ô, khoá "q,r". Ô không có khoá = ngoài bàn. */
  o: Record<string, LoaiO>;
  nguoiChoi: NguoiChoi;
  dich: Dich[]; // luôn xếp theo id tăng dần
  bom: Bom[];
  soDichGiet: number;
  luot: number; // số hành động trong tầng
  ketQua: 'dangChoi' | 'thang' | 'thua';
  nangCap: LoaiNangCap[]; // đã lấy, theo thứ tự
  tangNay: TangNay;
  /** Đang chờ chọn 1 trong các nâng cấp này (sau khi qua tầng đã giết hết địch). */
  choChon: LoaiNangCap[] | null;
  /** Không có = ván thường. 'ngay' = thử thách hằng ngày (seed = YYYYMMDD). 'tap' = tầng tập. */
  loaiVan?: 'ngay' | 'tap';
}

export type HanhDong =
  | { kieu: 'di'; toi: Hex }
  | { kieu: 'day'; muc: Hex } // đẩy địch đứng ở ô kề `muc`
  | { kieu: 'nem'; muc: Hex } // ném giáo vào địch ở `muc`
  | { kieu: 'luot'; toi: Hex } // lướt thẳng 2 ô (nâng cấp)
  | { kieu: 'chon'; nangCap: LoaiNangCap } // chọn nâng cấp — không tính là một lượt
  | { kieu: 'cho' }; // đứng chờ — chỉ được khi không còn nước nào khác (bị vây kín)
