// Hành vi của địch: tính đòn đã báo đánh vào đâu, đi đâu, báo đòn gì. Không có số ngẫu nhiên.
import { type Hex, HUONG, bang, cong, duongThang, huongToi, ke, khoa, khoangCach, langGieng } from './hex';
import type { Dich, DonBao, LoaiDich, TrangThai } from './state';

export const MAU_DICH: Record<LoaiDich, number> = { kiem: 1, cung: 1, bom: 1, khien: 2 };
export const TAM_CUNG = 4;
export const CUNG_GIU_XA = 2; // cung thủ cố đứng cách người chơi ít nhất 2 ô
export const TAM_BOM = 3;
export const HOI_CHIEU_BOM = 2; // nghỉ 2 lượt giữa hai lần ném
/**
 * Bom nổ sau 2 lượt địch (GAME_SPEC ghi "lượt kế tiếp" = 1). Đổi thành 2 vì với bán kính 1 và mỗi lượt
 * chỉ đi 1 ô, bom nổ sau 1 lượt thì không cách nào né — trái nguyên tắc "mọi thứ thấy trước, giải được".
 */
export const BOM_HEN = 2;

export type DonVi = { loai: 'nguoi' } | { loai: 'dich'; dich: Dich };

export function donViTai(s: TrangThai, h: Hex): DonVi | null {
  if (bang(s.nguoiChoi.vi, h)) return { loai: 'nguoi' };
  const d = s.dich.find((x) => bang(x.vi, h));
  return d ? { loai: 'dich', dich: d } : null;
}

export const trongBan = (s: TrangThai, h: Hex): boolean => s.o[khoa(h)] !== undefined;

/** Ô địch tự đi vào được: trong bàn, là đất (không vực, không cầu thang), không có ai. */
export function dichDiDuoc(s: TrangThai, h: Hex): boolean {
  return s.o[khoa(h)] === 'dat' && donViTai(s, h) === null;
}

/** Không có đơn vị nào trên các ô giữa (không gồm hai đầu). */
export function khongBiChan(s: TrangThai, tu: Hex, den: Hex): boolean {
  const h = huongToi(tu, den);
  if (h < 0) return false;
  return duongThang(tu, h, khoangCach(tu, den) - 1).every((o) => donViTai(s, o) === null);
}

/** Đường đi của một đòn đã báo, tính theo vị trí hiện tại. `trung` = ô có đơn vị ăn đòn (null = trượt). */
export function duongDon(s: TrangThai, d: Dich): { cacO: Hex[]; trung: Hex | null } {
  if (!d.bao) return { cacO: [], trung: null };
  if (d.bao.kieu === 'chem') {
    const o = cong(d.vi, HUONG[d.bao.huong]);
    if (!trongBan(s, o)) return { cacO: [], trung: null };
    return { cacO: [o], trung: donViTai(s, o) ? o : null };
  }
  const cacO: Hex[] = [];
  let trung: Hex | null = null;
  for (const o of duongThang(d.vi, d.bao.huong, d.bao.tam)) {
    if (!trongBan(s, o)) break;
    cacO.push(o);
    if (!trung && donViTai(s, o)) trung = o;
  }
  return { cacO, trung };
}

/** Có bắn thẳng từ `tu` tới người chơi được không (thẳng hàng, trong tầm, không ai chắn giữa trừ chính `d`). */
function banDuoc(s: TrangThai, tu: Hex, d: Dich): boolean {
  const p = s.nguoiChoi.vi;
  const h = huongToi(tu, p);
  const n = khoangCach(tu, p);
  if (h < 0 || n > TAM_CUNG) return false;
  return duongThang(tu, h, n - 1).every((o) => {
    const dv = donViTai(s, o);
    return dv === null || (dv.loai === 'dich' && dv.dich.id === d.id);
  });
}

/** Báo đòn mới dựa trên vị trí hiện tại (lính bom không báo đòn kiểu này, nó ném bom). */
export function lapKeHoach(s: TrangThai, d: Dich): DonBao | null {
  const p = s.nguoiChoi.vi;
  switch (d.loai) {
    case 'kiem':
    case 'khien':
      return ke(d.vi, p) ? { kieu: 'chem', huong: huongToi(d.vi, p) } : null;
    case 'cung':
      return banDuoc(s, d.vi, d) ? { kieu: 'ban', huong: huongToi(d.vi, p), tam: TAM_CUNG } : null;
    case 'bom':
      return null;
  }
}

/** Lính bom ném được ngay bây giờ không. */
export function nemBomDuoc(s: TrangThai, d: Dich): boolean {
  return d.loai === 'bom' && d.hoiChieu === 0 && khoangCach(d.vi, s.nguoiChoi.vi) <= TAM_BOM;
}

/** Khoảng cách đi bộ (BFS) tới các ô nguồn, qua ô địch đi được; ô của chính `d` coi như đi được. */
function banDoKhoangCach(s: TrangThai, nguon: Hex[], d: Dich): Map<string, number> {
  const kc = new Map<string, number>();
  const hang: Hex[] = [];
  for (const h of nguon) {
    kc.set(khoa(h), 0);
    hang.push(h);
  }
  const qua = (h: Hex) => dichDiDuoc(s, h) || bang(h, d.vi);
  while (hang.length) {
    const h = hang.shift()!;
    const k = kc.get(khoa(h))!;
    for (const n of langGieng(h)) {
      if (kc.has(khoa(n)) || !qua(n)) continue;
      kc.set(khoa(n), k + 1);
      hang.push(n);
    }
  }
  return kc;
}

/** Ô có khoảng cách nhỏ nhất trong `ungVien` (hoà thì lấy ô đầu theo thứ tự hướng). */
function gan(kc: Map<string, number>, ungVien: Hex[]): Hex | null {
  let tot: Hex | null = null;
  let min = Infinity;
  for (const h of ungVien) {
    const k = kc.get(khoa(h));
    if (k !== undefined && k < min) {
      min = k;
      tot = h;
    }
  }
  return tot;
}

/**
 * Đi 1 bước về phía các ô thoả `tot`, không bước vào ô gần người chơi hơn `giuXa`.
 * Đang đứng ở ô tốt thì đứng yên. Không tới gần được mà quá sát thì lùi ra.
 */
function diVe(s: TrangThai, d: Dich, tot: (h: Hex) => boolean, giuXa: number): Hex {
  const p = s.nguoiChoi.vi;
  if (tot(d.vi)) return d.vi;
  const ke1 = langGieng(d.vi).filter((h) => dichDiDuoc(s, h) && khoangCach(h, p) >= giuXa);
  const muc = Object.keys(s.o)
    .map((k) => {
      const [q, r] = k.split(',').map(Number);
      return { q, r };
    })
    .filter((h) => (dichDiDuoc(s, h) || bang(h, d.vi)) && tot(h));
  const kc = banDoKhoangCach(s, muc, d);
  const hienTai = kc.get(khoa(d.vi)) ?? Infinity;
  const toi = gan(kc, ke1);
  if (toi && kc.get(khoa(toi))! < hienTai) return toi;
  if (khoangCach(d.vi, p) < giuXa && ke1.length) return ke1[0];
  return d.vi;
}

/** Ô địch sẽ đứng sau bước di chuyển (có thể đứng yên). */
export function buocDi(s: TrangThai, d: Dich): Hex {
  const p = s.nguoiChoi.vi;
  switch (d.loai) {
    case 'kiem':
    case 'khien':
      // Tiến 1 ô lại gần: đi theo đường ngắn nhất tới một ô kề người chơi.
      return diVe(s, d, (h) => ke(h, p), 1);
    case 'cung':
      return diVe(s, d, (h) => khoangCach(h, p) >= CUNG_GIU_XA && banDuoc(s, h, d), CUNG_GIU_XA);
    case 'bom':
      // Đứng trong tầm ném nhưng không sát: cách 2–3 ô.
      return diVe(s, d, (h) => khoangCach(h, p) >= 2 && khoangCach(h, p) <= TAM_BOM, 2);
  }
}
