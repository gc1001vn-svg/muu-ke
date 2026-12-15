import type { TrangThai } from './logic/state';

export const KHOA_LUU = 'muu-ke';
export const PHIEN_BAN_DU_LIEU = 3; // 2: thêm địch (M2) · 3: giáo, bom, nâng cấp, hoàn tác (M4)

export interface CaiDat {
  chamHaiLan: boolean;
}

export interface DuLieuLuu {
  phienBan: number;
  van: TrangThai | null;
  /** Trạng thái trước hành động vừa làm, để hoàn tác. */
  truoc: TrangThai | null;
  kyLuc: number;
  /** Điểm cao nhất của thử thách hằng ngày, chỉ giữ ngày gần nhất. */
  kyLucNgay: { ngay: number; diem: number } | null;
  caiDat: CaiDat;
}

type Kho = Pick<Storage, 'getItem' | 'setItem'>;

export const duLieuTrong = (): DuLieuLuu => ({
  phienBan: PHIEN_BAN_DU_LIEU,
  van: null,
  truoc: null,
  kyLuc: 0,
  kyLucNgay: null,
  caiDat: { chamHaiLan: true },
});

/** Đọc dữ liệu đã lưu. Hỏng hoặc khác phiên bản → dữ liệu trống. */
export function docLuu(kho: Kho = localStorage): DuLieuLuu {
  try {
    const chu = kho.getItem(KHOA_LUU);
    if (!chu) return duLieuTrong();
    const d = JSON.parse(chu) as DuLieuLuu;
    if (d?.phienBan !== PHIEN_BAN_DU_LIEU) return duLieuTrong();
    return { ...duLieuTrong(), ...d, caiDat: { ...duLieuTrong().caiDat, ...d.caiDat } };
  } catch {
    return duLieuTrong();
  }
}

export function ghiLuu(d: DuLieuLuu, kho: Kho = localStorage): void {
  try {
    kho.setItem(KHOA_LUU, JSON.stringify(d));
  } catch {
    // Bộ nhớ đầy hoặc bị chặn: bỏ qua, game vẫn chơi tiếp được.
  }
}

/** Xoá hết dữ liệu (ván dở, kỷ lục, cài đặt). */
export function xoaHet(kho: Pick<Storage, 'removeItem'> = localStorage): void {
  try {
    kho.removeItem(KHOA_LUU);
  } catch {
    // bỏ qua
  }
}
