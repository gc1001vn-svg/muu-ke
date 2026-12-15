import { taoRng, tronSeed } from './rng';
import { MAU_TOI_DA, TAM_GIAO, type LoaiNangCap, type TrangThai } from './state';

export const TEN_NANG_CAP: Record<LoaiNangCap, { ten: string; moTa: string }> = {
  mauToiDa: { ten: '+1 máu tối đa', moTa: 'Thêm 1 trái tim và hồi 1 máu (tối đa 5)' },
  hoiDay: { ten: 'Hồi đầy máu', moTa: 'Hồi đầy trái tim' },
  tamGiao: { ten: 'Giáo xa', moTa: 'Tầm ném giáo +1 (thành 4 ô)' },
  dayManh: { ten: 'Đẩy mạnh', moTa: 'Đẩy địch lùi 2 ô' },
  luot: { ten: 'Lướt', moTa: 'Đi thẳng 2 ô, 1 lần mỗi tầng' },
  giap: { ten: 'Giáp', moTa: 'Chặn sát thương đầu tiên mỗi tầng' },
};

const LAP_DUOC: LoaiNangCap[] = ['mauToiDa', 'hoiDay'];

export const coNangCap = (s: TrangThai, l: LoaiNangCap): boolean => s.nangCap.includes(l);
export const tamGiao = (s: TrangThai): number => TAM_GIAO + (coNangCap(s, 'tamGiao') ? 1 : 0);

/** Các nâng cấp còn lấy được. */
export function conLayDuoc(s: TrangThai): LoaiNangCap[] {
  return (Object.keys(TEN_NANG_CAP) as LoaiNangCap[]).filter((l) => {
    if (l === 'mauToiDa') return s.nguoiChoi.mauToiDa < MAU_TOI_DA;
    if (LAP_DUOC.includes(l)) return true;
    return !coNangCap(s, l);
  });
}

/** 3 nâng cấp ngẫu nhiên theo seed của ván và tầng (tất định). */
export function ba(s: TrangThai): LoaiNangCap[] {
  return taoRng(tronSeed(s.seed, s.tang, 0x7a11)).tron(conLayDuoc(s)).slice(0, 3);
}

/** Áp nâng cấp lên bản sao `m` (được sửa). */
export function apNangCap(m: TrangThai, l: LoaiNangCap): void {
  m.nangCap.push(l);
  const n = m.nguoiChoi;
  switch (l) {
    case 'mauToiDa':
      n.mauToiDa = Math.min(MAU_TOI_DA, n.mauToiDa + 1);
      n.mau = Math.min(n.mauToiDa, n.mau + 1);
      break;
    case 'hoiDay':
      n.mau = n.mauToiDa;
      break;
    case 'giap':
      m.tangNay.giapCon = true; // có tác dụng ngay tầng này
      break;
    default:
      break; // tamGiao, dayManh, luot: chỉ cần ghi nhận
  }
}
