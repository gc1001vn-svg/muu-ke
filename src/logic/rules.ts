import { type Hex, bang, ke, khoa, langGieng } from './hex';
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
      return { hopLe: true };
    }
  }
}

/** Các ô người chơi đi tới được ở lượt này. */
export function oDiDuoc(s: TrangThai): Hex[] {
  return langGieng(s.nguoiChoi.vi).filter((h) => kiemHanhDong(s, { kieu: 'di', toi: h }).hopLe);
}

/** Hàm thuần: trả trạng thái mới, không sửa `s`. Hành động không hợp lệ → trả lại `s`. */
export function apDung(s: TrangThai, a: HanhDong): TrangThai {
  if (!kiemHanhDong(s, a).hopLe) return s;
  switch (a.kieu) {
    case 'di': {
      const moi: TrangThai = {
        ...s,
        nguoiChoi: { ...s.nguoiChoi, vi: a.toi },
        luot: s.luot + 1,
      };
      if (s.o[khoa(a.toi)] === 'cauThang') return quaTang(moi);
      return moi;
    }
  }
}

function quaTang(s: TrangThai): TrangThai {
  if (s.tang >= SO_TANG) return { ...s, ketQua: 'thang' };
  const tang = s.tang + 1;
  const t = taoTang(s.seed, tang);
  return { ...s, tang, o: t.o, nguoiChoi: { ...s.nguoiChoi, vi: t.batDau }, luot: 0 };
}
