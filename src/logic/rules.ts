import { type Hex, HUONG, bang, cong, huongToi, ke, khoa, langGieng } from './hex';
import { buocDi, donViTai, duongDon, lapKeHoach } from './enemies';
import { taoTang } from './levelgen';
import { SO_TANG, type HanhDong, type TrangThai } from './state';

export type KiemTra = { hopLe: true } | { hopLe: false; lyDo: string };

export function kiemHanhDong(s: TrangThai, a: HanhDong): KiemTra {
  if (s.ketQua !== 'dangChoi') return { hopLe: false, lyDo: 'Ván đã kết thúc' };
  switch (a.kieu) {
    case 'di': {
      const loai = s.o[khoa(a.toi)];
      if (loai === undefined) return { hopLe: false, lyDo: 'Ngoài bàn' };
      if (bang(a.toi, s.nguoiChoi.vi)) return { hopLe: false, lyDo: 'Đang đứng ở đây' };
      if (!ke(a.toi, s.nguoiChoi.vi)) return { hopLe: false, lyDo: 'Chỉ đi được sang ô kề bên' };
      if (loai === 'vuc') return { hopLe: false, lyDo: 'Không đi vào vực' };
      if (donViTai(s, a.toi)) return { hopLe: false, lyDo: 'Ô có địch' };
      return { hopLe: true };
    }
    case 'day': {
      const dv = donViTai(s, a.muc);
      if (!dv || dv.loai !== 'dich') return { hopLe: false, lyDo: 'Không có địch ở đó' };
      if (!ke(a.muc, s.nguoiChoi.vi)) return { hopLe: false, lyDo: 'Chỉ đẩy được địch đứng kề bên' };
      return { hopLe: true };
    }
  }
}

/** Các ô người chơi đi tới được ở lượt này. */
export function oDiDuoc(s: TrangThai): Hex[] {
  return langGieng(s.nguoiChoi.vi).filter((h) => kiemHanhDong(s, { kieu: 'di', toi: h }).hopLe);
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

/** Đẩy địch ở ô `muc` lùi 1 ô theo hướng từ người chơi ra. */
function day(m: TrangThai, muc: Hex): void {
  const d = m.dich.find((x) => bang(x.vi, muc))!;
  const dich = cong(d.vi, HUONG[huongToi(m.nguoiChoi.vi, d.vi)]);
  const loai = m.o[khoa(dich)];
  if (loai === 'vuc') return giet(m, d.id); // rơi vực
  const khac = donViTai(m, dich);
  if (loai === undefined || khac) {
    // Va mép bàn hoặc va đơn vị khác: không ai di chuyển, cả hai mất 1 máu.
    gaySatThuong(m, d.vi);
    if (khac) gaySatThuong(m, dich);
    return;
  }
  d.vi = dich;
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
  // 3. Bom nổ — M4.
  // 4. Địch còn sống di chuyển rồi báo đòn mới.
  for (const d of m.dich) {
    d.vi = buocDi(m, d);
    d.bao = lapKeHoach(m, d);
  }
}

/** Chỉ bước 1 (hành động người chơi), chưa tới lượt địch. Dùng cho test và báo trước kết quả. */
export function buocNguoiChoi(s: TrangThai, a: HanhDong): TrangThai {
  if (!kiemHanhDong(s, a).hopLe) return s;
  const m = structuredClone(s);
  m.luot += 1;
  switch (a.kieu) {
    case 'di':
      m.nguoiChoi.vi = a.toi;
      break;
    case 'day':
      day(m, a.muc);
      break;
  }
  return m;
}

/** Hàm thuần: cả lượt (bước 1–4). Không sửa `s`. Hành động không hợp lệ → trả lại `s`. */
export function apDung(s: TrangThai, a: HanhDong): TrangThai {
  const m = buocNguoiChoi(s, a);
  if (m === s) return s;
  if (a.kieu === 'di' && m.o[khoa(a.toi)] === 'cauThang') return quaTang(m);
  luotDich(m);
  return m;
}

function quaTang(m: TrangThai): TrangThai {
  // Chưa giết hết địch: chỉ hồi 1 máu. Giết hết: chọn nâng cấp (M4).
  if (m.dich.length > 0) m.nguoiChoi.mau = Math.min(m.nguoiChoi.mauToiDa, m.nguoiChoi.mau + 1);
  if (m.tang >= SO_TANG) return { ...m, ketQua: 'thang' };
  const tang = m.tang + 1;
  const t = taoTang(m.seed, tang);
  return { ...m, tang, o: t.o, dich: t.dich, nguoiChoi: { ...m.nguoiChoi, vi: t.batDau }, luot: 0 };
}
