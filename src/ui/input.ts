import { type Hex, HUONG, bang, cong, huongToi, khoa } from '../logic/hex';
import { donViTai } from '../logic/enemies';
import { apDung, kiemHanhDong } from '../logic/rules';
import type { HanhDong, TrangThai } from '../logic/state';
import { coNangCap } from '../logic/upgrades';

/** Chế độ chạm: thường (đi/đẩy), đang ngắm giáo, đang lướt. */
export type CheDo = 'thuong' | 'giao' | 'luot';

/** Kết quả một lần chạm lên bàn. */
export type PhanUng =
  | { loai: 'chon'; o: Hex; goiY: string }
  | { loai: 'lam'; hanhDong: HanhDong }
  | { loai: 'bo'; goiY: string };

/** Chạm vào mình = đứng chờ (chỉ khi bị vây kín); chạm địch = đẩy; chạm ô khác = đi. */
export function hanhDongTai(s: TrangThai, o: Hex, cheDo: CheDo = 'thuong'): HanhDong {
  if (cheDo === 'giao') return { kieu: 'nem', muc: o };
  if (cheDo === 'luot') return { kieu: 'luot', toi: o };
  if (bang(o, s.nguoiChoi.vi)) return { kieu: 'cho' };
  return donViTai(s, o)?.loai === 'dich' ? { kieu: 'day', muc: o } : { kieu: 'di', toi: o };
}

/**
 * Chạm 2 lần để xác nhận: lần 1 chọn ô (hiện trước kết quả), lần 2 vào đúng ô đó mới làm.
 * Tắt chạm 2 lần thì làm ngay khi hợp lệ.
 */
export function xuLyCham(
  s: TrangThai,
  chon: Hex | null,
  o: Hex | null,
  chamHaiLan: boolean,
  cheDo: CheDo = 'thuong',
): PhanUng {
  if (!o) return { loai: 'bo', goiY: '' };
  const a = hanhDongTai(s, o, cheDo);
  const k = kiemHanhDong(s, a);
  if (!k.hopLe) return { loai: 'bo', goiY: a.kieu === 'cho' ? '' : k.lyDo };
  if (!chamHaiLan || (chon && bang(chon, o))) return { loai: 'lam', hanhDong: a };
  return { loai: 'chon', o, goiY: duBao(s, a) };
}

/** Mô tả cú đẩy, đi theo đúng luật đẩy (kể cả Đẩy mạnh 2 ô). */
function moTaDay(s: TrangThai, muc: Hex): string {
  const huong = HUONG[huongToi(s.nguoiChoi.vi, muc)];
  const soO = coNangCap(s, 'dayManh') ? 2 : 1;
  let vi = muc;
  for (let i = 0; i < soO; i++) {
    const toi = cong(vi, huong);
    const loai = s.o[khoa(toi)];
    if (loai === 'vuc') return 'Đẩy địch rơi vực';
    if (loai === undefined) return 'Đẩy vào mép bàn: địch mất 1 máu';
    if (donViTai(s, toi)) return 'Đẩy va địch khác: cả hai mất 1 máu';
    vi = toi;
  }
  return `Đẩy địch lùi ${soO} ô`;
}

/** Báo trước kết quả bằng cách chạy thử cả lượt (luật tất định nên đúng tuyệt đối). */
export function duBao(s: TrangThai, a: HanhDong): string {
  const phan: string[] = [];
  switch (a.kieu) {
    case 'day':
      phan.push(moTaDay(s, a.muc));
      break;
    case 'di':
      phan.push(s.o[khoa(a.toi)] === 'cauThang' ? 'Xuống cầu thang' : 'Đi');
      break;
    case 'nem':
      phan.push('Ném giáo');
      break;
    case 'luot':
      phan.push(s.o[khoa(a.toi)] === 'cauThang' ? 'Lướt xuống cầu thang' : 'Lướt 2 ô');
      break;
    case 'cho':
      phan.push('Đứng chờ');
      break;
    case 'chon':
      break;
  }
  const ket = apDung(s, a);
  if (ket.tang === s.tang) {
    const mat = s.nguoiChoi.mau - ket.nguoiChoi.mau;
    if (mat > 0) phan.push(`⚠ mất ${mat} máu`);
    if (s.tangNay.giapCon && !ket.tangNay.giapCon) phan.push('giáp đỡ 1 đòn');
    const giet = ket.soDichGiet - s.soDichGiet;
    if (giet > 0) phan.push(`giết ${giet}`);
    if (ket.ketQua === 'thua') phan.push('THUA');
  }
  return `${phan.join(' · ')} — chạm lần nữa`;
}
