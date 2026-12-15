import { type Hex, bang } from '../logic/hex';
import { kiemHanhDong } from '../logic/rules';
import type { HanhDong, TrangThai } from '../logic/state';

/** Kết quả một lần chạm lên bàn. */
export type PhanUng =
  | { loai: 'chon'; o: Hex; goiY: string }
  | { loai: 'lam'; hanhDong: HanhDong }
  | { loai: 'bo'; goiY: string };

/**
 * Chạm 2 lần để xác nhận: lần 1 chọn ô (hiện trước kết quả), lần 2 vào đúng ô đó mới làm.
 * Tắt chạm 2 lần thì làm ngay khi hợp lệ.
 */
export function xuLyCham(s: TrangThai, chon: Hex | null, o: Hex | null, chamHaiLan: boolean): PhanUng {
  if (!o) return { loai: 'bo', goiY: '' };
  const a: HanhDong = { kieu: 'di', toi: o };
  const k = kiemHanhDong(s, a);
  if (!k.hopLe) return { loai: 'bo', goiY: k.lyDo };
  if (!chamHaiLan || (chon && bang(chon, o))) return { loai: 'lam', hanhDong: a };
  return { loai: 'chon', o, goiY: duBao(s, o) };
}

function duBao(s: TrangThai, o: Hex): string {
  const loai = s.o[`${o.q},${o.r}`];
  if (loai === 'cauThang') return 'Chạm lần nữa để xuống cầu thang';
  return 'Chạm lần nữa để đi';
}
