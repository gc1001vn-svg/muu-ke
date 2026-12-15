import { type Hex, bang, hexRaPixel, khoa, pixelRaHex, tatCaO } from '../logic/hex';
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

  // Người chơi.
  const pn = hexRaPixel(s.nguoiChoi.vi, b.co);
  ctx.beginPath();
  ctx.arc(b.cx + pn.x, b.cy + pn.y, b.co * 0.52, 0, Math.PI * 2);
  ctx.fillStyle = MAU.nguoi;
  ctx.fill();
  ctx.lineWidth = Math.max(3, b.co * 0.12);
  ctx.strokeStyle = MAU.vienNguoi;
  ctx.stroke();

  // Ô đang chọn: viền sáng dày.
  if (chon && !bang(chon, s.nguoiChoi.vi)) {
    const pc = hexRaPixel(chon, b.co);
    duongLucGiac(ctx, b.cx + pc.x, b.cy + pc.y, coO - 2);
    ctx.lineWidth = 4;
    ctx.strokeStyle = MAU.chon;
    ctx.stroke();
  }
}
