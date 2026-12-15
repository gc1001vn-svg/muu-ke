import { type Hex, HUONG, bang, cong, duongThang, huongToi, ke, khoa, khoangCach, langGieng } from './hex';
import { BOM_HEN, HOI_CHIEU_BOM, buocDi, donViTai, duongDon, khongBiChan, lapKeHoach, nemBomDuoc } from './enemies';
import { taoTang } from './levelgen';
import { SO_TANG, type HanhDong, type TrangThai } from './state';
import { apNangCap, ba, coNangCap, tamGiao } from './upgrades';

export type KiemTra = { hopLe: true } | { hopLe: false; lyDo: string };

const KHONG = (lyDo: string): KiemTra => ({ hopLe: false, lyDo });
const DUOC: KiemTra = { hopLe: true };

/** Ô người chơi đứng vào được: trong bàn, không vực, không có ai. */
function dungDuoc(s: TrangThai, h: Hex): boolean {
  const l = s.o[khoa(h)];
  return l !== undefined && l !== 'vuc' && !donViTai(s, h);
}

export function kiemHanhDong(s: TrangThai, a: HanhDong): KiemTra {
  if (s.ketQua !== 'dangChoi') return KHONG('Ván đã kết thúc');
  if (s.choChon) {
    return a.kieu === 'chon' && s.choChon.includes(a.nangCap) ? DUOC : KHONG('Chọn nâng cấp trước');
  }
  const p = s.nguoiChoi.vi;
  switch (a.kieu) {
    case 'di': {
      const loai = s.o[khoa(a.toi)];
      if (loai === undefined) return KHONG('Ngoài bàn');
      if (bang(a.toi, p)) return KHONG('Đang đứng ở đây');
      if (!ke(a.toi, p)) return KHONG('Chỉ đi được sang ô kề bên');
      if (loai === 'vuc') return KHONG('Không đi vào vực');
      if (donViTai(s, a.toi)) return KHONG('Ô có địch');
      return DUOC;
    }
    case 'day': {
      const dv = donViTai(s, a.muc);
      if (!dv || dv.loai !== 'dich') return KHONG('Không có địch ở đó');
      if (!ke(a.muc, p)) return KHONG('Chỉ đẩy được địch đứng kề bên');
      if (dv.dich.loai === 'khien') return KHONG('Lính khiên không đẩy được');
      return DUOC;
    }
    case 'nem': {
      if (s.nguoiChoi.giao) return KHONG('Giáo đang nằm trên bàn, đi tới để nhặt');
      const dv = donViTai(s, a.muc);
      if (!dv || dv.loai !== 'dich') return KHONG('Chỉ ném vào địch');
      if (huongToi(p, a.muc) < 0) return KHONG('Chỉ ném theo 6 đường thẳng');
      if (khoangCach(p, a.muc) > tamGiao(s)) return KHONG(`Giáo chỉ bay ${tamGiao(s)} ô`);
      if (!khongBiChan(s, p, a.muc)) return KHONG('Bị chắn');
      return DUOC;
    }
    case 'luot': {
      if (!coNangCap(s, 'luot')) return KHONG('Chưa có Lướt');
      if (s.tangNay.daLuot) return KHONG('Đã lướt ở tầng này');
      const h = huongToi(p, a.toi);
      if (h < 0 || khoangCach(p, a.toi) !== 2) return KHONG('Lướt thẳng đúng 2 ô');
      const giua = cong(p, HUONG[h]);
      if (!dungDuoc(s, giua) || !dungDuoc(s, a.toi)) return KHONG('Đường lướt bị chặn');
      return DUOC;
    }
    case 'chon':
      return KHONG('Không có nâng cấp để chọn');
    case 'cho':
      return conNuoc(s) ? KHONG('Còn nước đi khác') : DUOC;
  }
}

/** Còn hành động nào (trừ đứng chờ) không. */
export function conNuoc(s: TrangThai): boolean {
  const ke = langGieng(s.nguoiChoi.vi);
  return (
    ke.some((h) => kiemHanhDong(s, { kieu: 'di', toi: h }).hopLe || kiemHanhDong(s, { kieu: 'day', muc: h }).hopLe) ||
    mucNemDuoc(s).length > 0 ||
    oLuotDuoc(s).length > 0
  );
}

/** Các ô người chơi đi tới được ở lượt này. */
export function oDiDuoc(s: TrangThai): Hex[] {
  return langGieng(s.nguoiChoi.vi).filter((h) => kiemHanhDong(s, { kieu: 'di', toi: h }).hopLe);
}

/** Các địch ném giáo trúng được. */
export function mucNemDuoc(s: TrangThai): Hex[] {
  return s.dich.map((d) => d.vi).filter((h) => kiemHanhDong(s, { kieu: 'nem', muc: h }).hopLe);
}

/** Các ô lướt tới được. */
export function oLuotDuoc(s: TrangThai): Hex[] {
  return HUONG.map((_, i) => duongThang(s.nguoiChoi.vi, i, 2)[1]).filter(
    (h) => kiemHanhDong(s, { kieu: 'luot', toi: h }).hopLe,
  );
}

/** Điểm = số tầng đã qua × 10 + số địch đã chết. */
export function tinhDiem(s: TrangThai): number {
  const tangQua = s.ketQua === 'thang' ? SO_TANG : s.tang - 1;
  return tangQua * 10 + s.soDichGiet;
}

// ---- Các bước nhỏ, chỉ dùng trên bản sao `m` (được phép sửa) ----

/** 1 sát thương vào ô `h`: ai đứng đó thì ăn đòn. */
function gaySatThuong(m: TrangThai, h: Hex): void {
  if (bang(m.nguoiChoi.vi, h)) {
    if (m.tangNay.giapCon) {
      m.tangNay.giapCon = false; // giáp đỡ đòn đầu tiên của tầng
      return;
    }
    m.nguoiChoi.mau -= 1;
    if (m.nguoiChoi.mau <= 0) {
      m.nguoiChoi.mau = 0;
      m.ketQua = 'thua';
    }
    return;
  }
  const d = m.dich.find((x) => bang(x.vi, h));
  if (!d) return;
  d.mau -= 1;
  if (d.mau <= 0) giet(m, d.id);
}

function giet(m: TrangThai, id: number): void {
  m.dich = m.dich.filter((x) => x.id !== id);
  m.soDichGiet += 1;
}

/** Đẩy địch ở ô `muc` lùi `soO` ô theo hướng từ người chơi ra. Dừng ở ô đầu tiên bị chặn. */
function day(m: TrangThai, muc: Hex, soO: number): void {
  const d = m.dich.find((x) => bang(x.vi, muc))!;
  const huong = HUONG[huongToi(m.nguoiChoi.vi, d.vi)];
  for (let i = 0; i < soO; i++) {
    const dich = cong(d.vi, huong);
    const loai = m.o[khoa(dich)];
    if (loai === 'vuc') return giet(m, d.id); // rơi vực
    const khac = donViTai(m, dich);
    if (loai === undefined || khac) {
      // Va mép bàn hoặc va đơn vị khác: không ai di chuyển nữa, cả hai mất 1 máu.
      gaySatThuong(m, d.vi);
      if (khac) gaySatThuong(m, dich);
      return;
    }
    d.vi = dich;
  }
}

function nhatGiao(m: TrangThai, h: Hex): void {
  if (m.nguoiChoi.giao && bang(m.nguoiChoi.giao, h)) m.nguoiChoi.giao = null;
}

/** Bước 2–4 của một lượt (GAME_SPEC 3.4). */
function luotDich(m: TrangThai): void {
  // 2. Đòn đã báo ra đòn theo id tăng dần. Địch chết trước lượt của nó thì mất đòn.
  for (const id of m.dich.map((d) => d.id)) {
    const d = m.dich.find((x) => x.id === id);
    if (!d) continue;
    const { trung } = duongDon(m, d);
    d.bao = null;
    if (trung) gaySatThuong(m, trung);
    if (m.ketQua === 'thua') return;
  }
  // 3. Bom đến hạn phát nổ: bán kính 1, 1 sát thương cho mọi đơn vị.
  for (const b of m.bom) b.hen -= 1;
  const no = m.bom.filter((b) => b.hen <= 0);
  m.bom = m.bom.filter((b) => b.hen > 0);
  for (const b of no) {
    for (const h of [b.vi, ...langGieng(b.vi)]) {
      gaySatThuong(m, h);
      if (m.ketQua === 'thua') return;
    }
  }
  // 4. Địch còn sống di chuyển rồi báo đòn mới (lính bom: ném bom vào ô người chơi).
  for (const d of m.dich) {
    d.vi = buocDi(m, d);
    d.bao = lapKeHoach(m, d);
    if (d.loai === 'bom') {
      if (d.hoiChieu > 0) d.hoiChieu -= 1;
      else if (nemBomDuoc(m, d)) {
        m.bom.push({ vi: m.nguoiChoi.vi, hen: BOM_HEN });
        d.hoiChieu = HOI_CHIEU_BOM;
      }
    }
  }
}

/** Chỉ bước 1 (hành động người chơi), chưa tới lượt địch. Dùng cho test và báo trước kết quả. */
export function buocNguoiChoi(s: TrangThai, a: HanhDong): TrangThai {
  if (!kiemHanhDong(s, a).hopLe) return s;
  const m = structuredClone(s);
  if (a.kieu === 'chon') {
    apNangCap(m, a.nangCap);
    m.choChon = null;
    return m;
  }
  m.luot += 1;
  switch (a.kieu) {
    case 'di':
      m.nguoiChoi.vi = a.toi;
      nhatGiao(m, a.toi);
      break;
    case 'day':
      day(m, a.muc, coNangCap(m, 'dayManh') ? 2 : 1);
      break;
    case 'nem':
      m.nguoiChoi.giao = a.muc; // giáo rơi tại ô đó
      gaySatThuong(m, a.muc);
      break;
    case 'luot': {
      nhatGiao(m, cong(m.nguoiChoi.vi, HUONG[huongToi(m.nguoiChoi.vi, a.toi)]));
      m.nguoiChoi.vi = a.toi;
      nhatGiao(m, a.toi);
      m.tangNay.daLuot = true;
      break;
    }
    case 'cho':
      break;
  }
  return m;
}

/** Hàm thuần: cả lượt (bước 1–4). Không sửa `s`. Hành động không hợp lệ → trả lại `s`. */
export function apDung(s: TrangThai, a: HanhDong): TrangThai {
  const m = buocNguoiChoi(s, a);
  if (m === s || a.kieu === 'chon') return m; // chọn nâng cấp không tốn lượt
  if ((a.kieu === 'di' || a.kieu === 'luot') && m.o[khoa(a.toi)] === 'cauThang') return quaTang(m);
  luotDich(m);
  return m;
}

function quaTang(m: TrangThai): TrangThai {
  if (m.tang >= SO_TANG || m.loaiVan === 'tap') return { ...m, ketQua: 'thang' };
  const giatHet = m.dich.length === 0;
  // Chưa giết hết địch: chỉ hồi 1 máu.
  if (!giatHet) m.nguoiChoi.mau = Math.min(m.nguoiChoi.mauToiDa, m.nguoiChoi.mau + 1);
  const tang = m.tang + 1;
  const t = taoTang(m.seed, tang);
  const moi: TrangThai = {
    ...m,
    tang,
    o: t.o,
    dich: t.dich,
    bom: [],
    // Giáo bỏ lại tầng cũ thì về tay (không để kẹt cả ván không có giáo).
    nguoiChoi: { ...m.nguoiChoi, vi: t.batDau, giao: null },
    luot: 0,
    tangNay: { daLuot: false, giapCon: coNangCap(m, 'giap'), daHoanTac: false },
    choChon: null,
  };
  // Giết hết: chọn 1 trong 3 nâng cấp ngẫu nhiên.
  if (giatHet) moi.choChon = ba(moi);
  return moi;
}
