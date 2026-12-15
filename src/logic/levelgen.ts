import { BAN_KINH, MAU_KHOI_DAU, type LoaiO, type TrangThai } from './state';
import { type Hex, khoa, khoangCach, langGieng, tatCaO } from './hex';
import { taoRng, tronSeed } from './rng';

export interface Tang {
  o: Record<string, LoaiO>;
  batDau: Hex;
  cauThang: Hex;
}

const SO_VUC_IT = 3;
const SO_VUC_NHIEU = 6;

/** Có đường đi (qua ô không phải vực) từ `tu` tới `den` không. */
export function coDuong(o: Record<string, LoaiO>, tu: Hex, den: Hex): boolean {
  const da = new Set([khoa(tu)]);
  const hang: Hex[] = [tu];
  while (hang.length) {
    const h = hang.shift()!;
    if (khoa(h) === khoa(den)) return true;
    for (const n of langGieng(h)) {
      const k = khoa(n);
      if (da.has(k) || o[k] === undefined || o[k] === 'vuc') continue;
      da.add(k);
      hang.push(n);
    }
  }
  return false;
}

/** Sinh một tầng. Tất định: cùng (seed, tang) → cùng bàn. */
export function taoTang(seed: number, tang: number): Tang {
  const rng = taoRng(tronSeed(seed, tang));
  const cacO = tatCaO(BAN_KINH);
  const vien = cacO.filter((h) => khoangCach(h, { q: 0, r: 0 }) === BAN_KINH);

  for (;;) {
    const batDau = rng.chon(vien);
    const xa = vien.filter((h) => khoangCach(h, batDau) >= BAN_KINH + 2);
    const cauThang = rng.chon(xa);

    const o: Record<string, LoaiO> = {};
    for (const h of cacO) o[khoa(h)] = 'dat';
    o[khoa(cauThang)] = 'cauThang';

    // Vực không đặt sát chỗ bắt đầu, để nước đi đầu tiên luôn an toàn.
    const camVuc = new Set([khoa(batDau), khoa(cauThang), ...langGieng(batDau).map(khoa)]);
    const ungVien = rng.tron(cacO.filter((h) => !camVuc.has(khoa(h))));
    const soVuc = rng.nguyen(SO_VUC_IT, SO_VUC_NHIEU);
    for (let i = 0; i < soVuc; i++) o[khoa(ungVien[i])] = 'vuc';

    if (coDuong(o, batDau, cauThang)) return { o, batDau, cauThang };
  }
}

export function taoVanMoi(seed: number): TrangThai {
  const t = taoTang(seed, 1);
  return {
    seed: seed >>> 0,
    tang: 1,
    o: t.o,
    nguoiChoi: { vi: t.batDau, mau: MAU_KHOI_DAU, mauToiDa: MAU_KHOI_DAU },
    luot: 0,
    ketQua: 'dangChoi',
  };
}


