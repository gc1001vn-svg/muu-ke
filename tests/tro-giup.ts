// Dựng bàn thử bằng tay cho test.
import { type Hex, khoa, tatCaO } from '../src/logic/hex';
import type { Bom, Dich, DonBao, LoaiDich, LoaiNangCap, LoaiO, TrangThai } from '../src/logic/state';

export interface DichThu {
  id: number;
  loai?: LoaiDich;
  vi: Hex;
  mau?: number;
  bao?: DonBao | null;
  hoiChieu?: number;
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
  giao?: Hex | null;
  bom?: Bom[];
  nangCap?: LoaiNangCap[];
  giapCon?: boolean;
}): TrangThai {
  const ban: Record<string, LoaiO> = {};
  for (const h of tatCaO(4)) ban[khoa(h)] = 'dat';
  for (const v of o.vuc ?? []) ban[khoa(v)] = 'vuc';
  ban[khoa(o.cauThang ?? { q: 0, r: -4 })] = 'cauThang';
  const dich: Dich[] = (o.dich ?? [])
    .map((d) => ({
      id: d.id,
      loai: d.loai ?? 'kiem',
      vi: d.vi,
      mau: d.mau ?? (d.loai === 'khien' ? 2 : 1),
      bao: d.bao ?? null,
      hoiChieu: d.hoiChieu ?? 0,
    }))
    .sort((a, b) => a.id - b.id);
  return {
    seed: 1,
    tang: o.tang ?? 1,
    o: ban,
    nguoiChoi: { vi: o.nguoi, mau: o.mau ?? 3, mauToiDa: o.mauToiDa ?? 3, giao: o.giao ?? null },
    dich,
    bom: o.bom ?? [],
    soDichGiet: 0,
    luot: 0,
    ketQua: 'dangChoi',
    nangCap: o.nangCap ?? [],
    tangNay: { daLuot: false, giapCon: o.giapCon ?? false, daHoanTac: false },
    choChon: null,
  };
}

export const h = (q: number, r: number): Hex => ({ q, r });
export const chem = (huong: number): DonBao => ({ kieu: 'chem', huong });
export const ban4 = (huong: number): DonBao => ({ kieu: 'ban', huong, tam: 4 });
