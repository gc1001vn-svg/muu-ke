// Toạ độ lục giác kiểu trục (axial q, r), bàn đầu dẹt (flat-top).

export interface Hex {
  readonly q: number;
  readonly r: number;
}

/** 6 hướng, theo chiều kim đồng hồ bắt đầu từ phải-dưới. */
export const HUONG: readonly Hex[] = [
  { q: 1, r: 0 },
  { q: 0, r: 1 },
  { q: -1, r: 1 },
  { q: -1, r: 0 },
  { q: 0, r: -1 },
  { q: 1, r: -1 },
];

export const hex = (q: number, r: number): Hex => ({ q, r });
export const khoa = (h: Hex): string => `${h.q},${h.r}`;
export const bang = (a: Hex, b: Hex): boolean => a.q === b.q && a.r === b.r;
export const cong = (a: Hex, b: Hex): Hex => ({ q: a.q + b.q, r: a.r + b.r });
export const nhan = (a: Hex, k: number): Hex => ({ q: a.q * k, r: a.r * k });

export function khoangCach(a: Hex, b: Hex): number {
  const dq = a.q - b.q;
  const dr = a.r - b.r;
  return (Math.abs(dq) + Math.abs(dr) + Math.abs(dq + dr)) / 2;
}

export const langGieng = (h: Hex): Hex[] => HUONG.map((d) => cong(h, d));
export const ke = (a: Hex, b: Hex): boolean => khoangCach(a, b) === 1;

export function trongBan(h: Hex, banKinh: number): boolean {
  return khoangCach(h, { q: 0, r: 0 }) <= banKinh;
}

/** Mọi ô của bàn bán kính `banKinh`, thứ tự cố định (q rồi r tăng dần). */
export function tatCaO(banKinh: number): Hex[] {
  const ra: Hex[] = [];
  for (let q = -banKinh; q <= banKinh; q++) {
    for (let r = Math.max(-banKinh, -q - banKinh); r <= Math.min(banKinh, -q + banKinh); r++) {
      ra.push({ q, r });
    }
  }
  return ra;
}

/** Các ô trên đường thẳng từ `goc` theo hướng `huong` (không gồm `goc`), dài `doDai` ô. */
export function duongThang(goc: Hex, huong: number, doDai: number): Hex[] {
  const d = HUONG[huong];
  const ra: Hex[] = [];
  for (let i = 1; i <= doDai; i++) ra.push(cong(goc, nhan(d, i)));
  return ra;
}

/** Nếu `b` nằm trên 1 trong 6 đường thẳng từ `a` thì trả số hướng, không thì -1. */
export function huongToi(a: Hex, b: Hex): number {
  const n = khoangCach(a, b);
  if (n === 0) return -1;
  for (let i = 0; i < 6; i++) {
    const d = HUONG[i];
    if (a.q + d.q * n === b.q && a.r + d.r * n === b.r) return i;
  }
  return -1;
}

// --- Đổi qua lại pixel (đầu dẹt). `co` = bán kính hình lục giác tính bằng pixel. ---

export function hexRaPixel(h: Hex, co: number): { x: number; y: number } {
  return { x: co * 1.5 * h.q, y: co * Math.sqrt(3) * (h.r + h.q / 2) };
}

export function lamTron(qf: number, rf: number): Hex {
  const sf = -qf - rf;
  let q = Math.round(qf);
  let r = Math.round(rf);
  const s = Math.round(sf);
  const dq = Math.abs(q - qf);
  const dr = Math.abs(r - rf);
  const ds = Math.abs(s - sf);
  if (dq > dr && dq > ds) q = -r - s;
  else if (dr > ds) r = -q - s;
  return { q: q + 0, r: r + 0 }; // +0 bỏ -0
}

export function pixelRaHex(x: number, y: number, co: number): Hex {
  const qf = ((2 / 3) * x) / co;
  const rf = ((-1 / 3) * x + (Math.sqrt(3) / 3) * y) / co;
  return lamTron(qf, rf);
}
