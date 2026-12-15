import { BAN_KINH, MAU_KHOI_DAU, type Dich, type LoaiDich, type LoaiO, type TrangThai } from './state';
import { MAU_DICH, lapKeHoach } from './enemies';
import { type Hex, khoa, khoangCach, langGieng, tatCaO } from './hex';
import { taoRng, tronSeed } from './rng';

export interface Tang {
  o: Record<string, LoaiO>;
  batDau: Hex;
  cauThang: Hex;
  dich: Dich[];
}

/** Số địch: tầng 1–2: 2 con, cứ 2 tầng thêm 1 con, tối đa 6. */
export const soDich = (tang: number): number => Math.min(6, 2 + Math.floor((tang - 1) / 2));

/** Loại địch có thể xuất hiện ở tầng này: lính bom từ tầng 3, lính khiên từ tầng 5. */
export function loaiCoThe(tang: number): LoaiDich[] {
  const ds: LoaiDich[] = ['kiem', 'cung'];
  if (tang >= 3) ds.push('bom');
  if (tang >= 5) ds.push('khien');
  return ds;
}

const DICH_CACH_XA = 3; // địch đứng cách chỗ bắt đầu ít nhất 3 ô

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

    if (!coDuong(o, batDau, cauThang)) continue;

    const choDich = rng.tron(
      cacO.filter((h) => o[khoa(h)] === 'dat' && khoangCach(h, batDau) >= DICH_CACH_XA),
    );
    const loai = loaiCoThe(tang);
    const dich: Dich[] = choDich.slice(0, soDich(tang)).map((vi, i) => {
      const l = rng.chon(loai);
      return { id: i + 1, loai: l, vi, mau: MAU_DICH[l], bao: null, hoiChieu: 0 };
    });
    // Báo đòn đầu tầng (chưa di chuyển): ai đã nhắm được người chơi thì báo luôn.
    const tam = { o, nguoiChoi: { vi: batDau }, dich } as TrangThai;
    for (const d of dich) d.bao = lapKeHoach(tam, d);
    return { o, batDau, cauThang, dich };
  }
}

export function taoVanMoi(seed: number): TrangThai {
  const t = taoTang(seed, 1);
  return {
    seed: seed >>> 0,
    tang: 1,
    o: t.o,
    nguoiChoi: { vi: t.batDau, mau: MAU_KHOI_DAU, mauToiDa: MAU_KHOI_DAU, giao: null },
    dich: t.dich,
    bom: [],
    soDichGiet: 0,
    luot: 0,
    ketQua: 'dangChoi',
    nangCap: [],
    tangNay: { daLuot: false, giapCon: false, daHoanTac: false },
    choChon: null,
  };
}


