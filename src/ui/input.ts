import { type Hex, HUONG, bang, cong, huongToi, khoa } from '../logic/hex';
import { donViTai } from '../logic/enemies';
import { apDung, kiemHanhDong } from '../logic/rules';
import type { HanhDong, TrangThai } from '../logic/state';

/** Kết quả một lần chạm lên bàn. */
export type PhanUng =
  | { loai: 'chon'; o: Hex; goiY: string }
  | { loai: 'lam'; hanhDong: HanhDong }
  | { loai: 'bo'; goiY: string };

/** Chạm vào địch = đẩy; chạm ô khác = đi. */
export function hanhDongTai(s: TrangThai, o: Hex): HanhDong {
  return donViTai(s, o)?.loai === 'dich' ? { kieu: 'day', muc: o } : { kieu: 'di', toi: o };
}

/**
 * Chạm 2 lần để xác nhận: lần 1 chọn ô (hiện trước kết quả), lần 2 vào đúng ô đó mới làm.
 * Tắt chạm 2 lần thì làm ngay khi hợp lệ.
 */
export function xuLyCham(s: TrangThai, chon: Hex | null, o: Hex | null, chamHaiLan: boolean): PhanUng {
  if (!o) return { loai: 'bo', goiY: '' };
  const a = hanhDongTai(s, o);
  const k = kiemHanhDong(s, a);
  if (!k.hopLe) return { loai: 'bo', goiY: k.lyDo };
  if (!chamHaiLan || (chon && bang(chon, o))) return { loai: 'lam', hanhDong: a };
  return { loai: 'chon', o, goiY: duBao(s, a) };
}

/** Báo trước kết quả bằng cách chạy thử cả lượt (luật tất định nên đúng tuyệt đối). */
export function duBao(s: TrangThai, a: HanhDong): string {
  const phan: string[] = [];
  if (a.kieu === 'day') {
    const sauLung = cong(a.muc, HUONG[huongToi(s.nguoiChoi.vi, a.muc)]);
    const loai = s.o[khoa(sauLung)];
    if (loai === 'vuc') phan.push('Đẩy địch rơi vực');
    else if (loai === undefined) phan.push('Đẩy vào mép bàn: địch mất 1 máu');
    else if (donViTai(s, sauLung)) phan.push('Đẩy va địch khác: cả hai mất 1 máu');
    else phan.push('Đẩy địch lùi 1 ô');
  } else {
    phan.push(s.o[khoa(a.toi)] === 'cauThang' ? 'Xuống cầu thang' : 'Đi');
  }
  const ket = apDung(s, a);
  if (ket.tang === s.tang) {
    const mat = s.nguoiChoi.mau - ket.nguoiChoi.mau;
    if (mat > 0) phan.push(`⚠ mất ${mat} máu`);
    const giet = ket.soDichGiet - s.soDichGiet;
    if (giet > 0) phan.push(`giết ${giet}`);
    if (ket.ketQua === 'thua') phan.push('THUA');
  }
  return `${phan.join(' · ')} — chạm lần nữa`;
}
