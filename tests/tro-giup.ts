// Dựng bàn thử bằng tay cho test.
import { type Hex, khoa, tatCaO } from '../src/logic/hex';
import type { Dich, DonBao, LoaiDich, LoaiO, TrangThai } from '../src/logic/state';

export interface DichThu {
  id: number;
  loai?: LoaiDich;
  vi: Hex;
  mau?: number;
  bao?: DonBao | null;
}

/** Bàn toàn đất bán kính 4, cầu thang mặc định ở (0,-4). */
export function dungBan(o: {
  nguoi: Hex;
  dich?: DichThu[];
  vuc?: Hex[];
  cauThang?: Hex;
  mau?: number;
  mauToiDa?: number;
  tang?: number;
}): TrangThai {
  const ban: Record<string, LoaiO> = {};
  for (const h of tatCaO(4)) ban[khoa(h)] = 'dat';
  for (const v of o.vuc ?? []) ban[khoa(v)] = 'vuc';
  ban[khoa(o.cauThang ?? { q: 0, r: -4 })] = 'cauThang';
  const dich: Dich[] = (o.dich ?? [])
    .map((d) => ({ id: d.id, loai: d.loai ?? 'kiem', vi: d.vi, mau: d.mau ?? 1, bao: d.bao ?? null }))
    .sort((a, b) => a.id - b.id);
  return {
    seed: 1,
    tang: o.tang ?? 1,
    o: ban,
    nguoiChoi: { vi: o.nguoi, mau: o.mau ?? 3, mauToiDa: o.mauToiDa ?? 3 },
    dich,
    soDichGiet: 0,
    luot: 0,
    ketQua: 'dangChoi',
  };
}

export const h = (q: number, r: number): Hex => ({ q, r });
export const chem = (huong: number): DonBao => ({ kieu: 'chem', huong });
export const ban4 = (huong: number): DonBao => ({ kieu: 'ban', huong, tam: 4 });
