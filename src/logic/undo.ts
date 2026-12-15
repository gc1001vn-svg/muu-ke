// Hoàn tác: 1 lần mỗi tầng, quay lại trước hành động vừa làm.
import { apDung } from './rules';
import type { HanhDong, TrangThai } from './state';

export interface LichSu {
  van: TrangThai;
  /** Trạng thái ngay trước hành động vừa làm; null = không có gì để hoàn tác. */
  truoc: TrangThai | null;
}

export function coTheHoanTac(l: LichSu): boolean {
  return l.truoc !== null && l.truoc.tang === l.van.tang && !l.van.tangNay.daHoanTac;
}

export function thucHien(l: LichSu, a: HanhDong): LichSu {
  const moi = apDung(l.van, a);
  if (moi === l.van) return l;
  // Chọn nâng cấp không hoàn tác được (không lưu `truoc`).
  return { van: moi, truoc: a.kieu === 'chon' ? null : l.van };
}

export function hoanTac(l: LichSu): LichSu {
  if (!coTheHoanTac(l)) return l;
  const t = l.truoc!;
  return { van: { ...t, tangNay: { ...t.tangNay, daHoanTac: true } }, truoc: null };
}
