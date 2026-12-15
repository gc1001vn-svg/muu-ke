import { type Hex, bang, hexRaPixel, ke, khoa, pixelRaHex, tatCaO } from '../logic/hex';
import { duongDon } from '../logic/enemies';
import type { Dich } from '../logic/state';
import { BAN_KINH, type TrangThai } from '../logic/state';

export const MAU = {
  nen: '#0f1115',
  dat: '#2a3140',
  vienDat: '#4a556b',
  diDuoc: '#3a4a66',
  vuc: '#000000',
  vienVuc: '#1c1f26',
  cauThang: '#8a6d12',
  vachCauThang: '#ffcc33',
  nguoi: '#f2f2f2',
  vienNguoi: '#ffcc33',
  chon: '#ffcc33',
  nhamTo: 'rgba(255, 40, 60, 0.38)',
  nham: '#ff3347',
  kiem: '#d93a46',
  cung: '#e07b00',
};

/** Kích thước bàn tính theo khung chứa. */
export interface BoCuc {
  co: number; // bán kính 1 ô (pixel CSS)
  cx: number; // tâm bàn
  cy: number;
  rong: number;
  cao: number;
}

const LE = 3;

export function tinhBoCuc(rong: number, cao: number): BoCuc {
  // Bàn đầu dẹt bán kính R: rộng = (3R + 2)·co, cao = (2R + 1)·√3·co.
  const R = BAN_KINH;
  const co = Math.min((rong - 2 * LE) / (3 * R + 2), (cao - 2 * LE) / ((2 * R + 1) * Math.sqrt(3)));
  return { co, cx: rong / 2, cy: cao / 2, rong, cao };
}

export function oTaiDiem(b: BoCuc, x: number, y: number): Hex | null {
  const h = pixelRaHex(x - b.cx, y - b.cy, b.co);
  return Math.abs(h.q) <= BAN_KINH && Math.abs(h.r) <= BAN_KINH && Math.abs(h.q + h.r) <= BAN_KINH ? h : null;
}

function duongLucGiac(ctx: CanvasRenderingContext2D, x: number, y: number, co: number): void {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const g = (Math.PI / 3) * i;
    const px = x + co * Math.cos(g);
    const py = y + co * Math.sin(g);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

export interface CanhVe {
  s: TrangThai;
  chon: Hex | null;
  diDuoc: Hex[];
}

export function veBan(ctx: CanvasRenderingContext2D, b: BoCuc, { s, chon, diDuoc }: CanhVe): void {
  ctx.fillStyle = MAU.nen;
  ctx.fillRect(0, 0, b.rong, b.cao);
  const diDuocSet = new Set(diDuoc.map(khoa));
  const coO = b.co - 1.5; // chừa khe giữa các ô

  for (const h of tatCaO(BAN_KINH)) {
    const loai = s.o[khoa(h)];
    const p = hexRaPixel(h, b.co);
    const x = b.cx + p.x;
    const y = b.cy + p.y;

    if (loai === 'vuc') {
      duongLucGiac(ctx, x, y, coO);
      ctx.fillStyle = MAU.vuc;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = MAU.vienVuc;
      ctx.stroke();
      // Ký hiệu vực: các vòng nhỏ dần (thấy được dưới nắng, không chỉ dựa vào màu).
      for (const k of [0.62, 0.36]) {
        duongLucGiac(ctx, x, y, coO * k);
        ctx.strokeStyle = '#2b2f38';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      continue;
    }

    duongLucGiac(ctx, x, y, coO);
    ctx.fillStyle = loai === 'cauThang' ? MAU.cauThang : diDuocSet.has(khoa(h)) ? MAU.diDuoc : MAU.dat;
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = MAU.vienDat;
    ctx.stroke();

    if (loai === 'cauThang') {
      // Ba bậc thang.
      ctx.strokeStyle = MAU.vachCauThang;
      ctx.lineWidth = Math.max(2, b.co * 0.1);
      ctx.lineCap = 'round';
      const w = b.co * 0.5;
      for (let i = 0; i < 3; i++) {
        const yy = y - b.co * 0.3 + i * b.co * 0.3;
        const lech = i * w * 0.3;
        ctx.beginPath();
        ctx.moveTo(x - w + lech, yy);
        ctx.lineTo(x + w - lech, yy);
        ctx.stroke();
      }
    } else if (diDuocSet.has(khoa(h))) {
      ctx.fillStyle = '#7d8fb3';
      ctx.beginPath();
      ctx.arc(x, y, Math.max(2.5, b.co * 0.09), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tam = (h: Hex) => {
    const p = hexRaPixel(h, b.co);
    return { x: b.cx + p.x, y: b.cy + p.y };
  };

  // Ô bị nhắm: tô đỏ.
  const don = s.dich.map((d) => ({ d, ...duongDon(s, d) }));
  for (const { cacO } of don) {
    for (const h of cacO) {
      const p = tam(h);
      duongLucGiac(ctx, p.x, p.y, coO);
      ctx.fillStyle = MAU.nhamTo;
      ctx.fill();
    }
  }

  // Địch.
  for (const d of s.dich) veDich(ctx, d, tam(d.vi), b.co, ke(d.vi, s.nguoiChoi.vi));

  // Người chơi.
  const pn = hexRaPixel(s.nguoiChoi.vi, b.co);
  ctx.beginPath();
  ctx.arc(b.cx + pn.x, b.cy + pn.y, b.co * 0.52, 0, Math.PI * 2);
  ctx.fillStyle = MAU.nguoi;
  ctx.fill();
  ctx.lineWidth = Math.max(3, b.co * 0.12);
  ctx.strokeStyle = MAU.vienNguoi;
  ctx.stroke();

  // Mũi tên hướng đòn + ✕ ở ô ăn đòn (vẽ trên cùng để không bị che).
  for (const { d, cacO, trung } of don) {
    if (!d.bao || cacO.length === 0) continue;
    const dau = tam(d.vi);
    const cuoi = tam(trung ?? cacO[cacO.length - 1]);
    veMuiTen(ctx, dau, cuoi, b.co);
    for (const h of d.bao.kieu === 'chem' ? cacO : trung ? [trung] : []) veDauX(ctx, tam(h), b.co);
  }

  // Ô đang chọn: viền sáng dày.
  if (chon && !bang(chon, s.nguoiChoi.vi)) {
    const pc = hexRaPixel(chon, b.co);
    duongLucGiac(ctx, b.cx + pc.x, b.cy + pc.y, coO - 2);
    ctx.lineWidth = 4;
    ctx.strokeStyle = MAU.chon;
    ctx.stroke();
  }
}

function veDauX(ctx: CanvasRenderingContext2D, p: { x: number; y: number }, co: number): void {
  const k = co * 0.32;
  ctx.lineCap = 'round';
  for (const [w, mau] of [[Math.max(6, co * 0.24), '#000'], [Math.max(3.5, co * 0.14), MAU.nham]] as const) {
    ctx.lineWidth = w;
    ctx.strokeStyle = mau;
    ctx.beginPath();
    ctx.moveTo(p.x - k, p.y - k);
    ctx.lineTo(p.x + k, p.y + k);
    ctx.moveTo(p.x + k, p.y - k);
    ctx.lineTo(p.x - k, p.y + k);
    ctx.stroke();
  }
}

function veMuiTen(
  ctx: CanvasRenderingContext2D,
  a: { x: number; y: number },
  b: { x: number; y: number },
  co: number,
): void {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const dai = Math.hypot(dx, dy);
  if (dai < 1) return;
  const ux = dx / dai;
  const uy = dy / dai;
  // Bắt đầu ở mép thân địch, kết thúc trước tâm ô đích.
  const x0 = a.x + ux * co * 0.55;
  const y0 = a.y + uy * co * 0.55;
  const x1 = b.x - ux * co * 0.45;
  const y1 = b.y - uy * co * 0.45;
  const mui = co * 0.3;
  ctx.strokeStyle = MAU.nham;
  ctx.fillStyle = MAU.nham;
  ctx.lineWidth = Math.max(2.5, co * 0.09);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1 - ux * mui * 0.6, y1 - uy * mui * 0.6);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x1 - ux * mui - uy * mui * 0.6, y1 - uy * mui + ux * mui * 0.6);
  ctx.lineTo(x1 - ux * mui + uy * mui * 0.6, y1 - uy * mui - ux * mui * 0.6);
  ctx.closePath();
  ctx.fill();
}

function veDich(
  ctx: CanvasRenderingContext2D,
  d: Dich,
  p: { x: number; y: number },
  co: number,
  dayDuoc: boolean,
): void {
  const r = co * 0.5;
  ctx.beginPath();
  ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
  ctx.fillStyle = d.loai === 'kiem' ? MAU.kiem : MAU.cung;
  ctx.fill();
  ctx.lineWidth = dayDuoc ? 3 : 2;
  ctx.strokeStyle = dayDuoc ? '#ffffff' : '#000000';
  ctx.stroke();

  ctx.strokeStyle = '#ffffff';
  ctx.lineCap = 'round';
  ctx.lineWidth = Math.max(2, co * 0.09);
  ctx.beginPath();
  if (d.loai === 'kiem') {
    // Thanh kiếm chéo + chuôi.
    const k = r * 0.6;
    ctx.moveTo(p.x - k, p.y + k);
    ctx.lineTo(p.x + k, p.y - k);
    ctx.moveTo(p.x - k * 0.75, p.y + k * 0.05);
    ctx.lineTo(p.x - k * 0.05, p.y + k * 0.75);
  } else {
    // Cánh cung + dây.
    ctx.arc(p.x - r * 0.25, p.y, r * 0.6, -Math.PI / 2.4, Math.PI / 2.4);
    const y = r * 0.6 * Math.sin(Math.PI / 2.4);
    const x = p.x - r * 0.25 + r * 0.6 * Math.cos(Math.PI / 2.4);
    ctx.moveTo(x, p.y - y);
    ctx.lineTo(x, p.y + y);
  }
  ctx.stroke();

  // Máu > 1: chấm nhỏ phía dưới.
  if (d.mau > 1) {
    for (let i = 0; i < d.mau; i++) {
      ctx.beginPath();
      ctx.arc(p.x + (i - (d.mau - 1) / 2) * co * 0.22, p.y + r + co * 0.12, co * 0.08, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
    }
  }
}
