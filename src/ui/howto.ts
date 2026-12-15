// Màn "Cách chơi": 3 trang có hình minh hoạ (vẽ bằng chính bộ vẽ bàn cờ) + nút vào tầng tập.
import { khoa } from '../logic/hex';
import { vanTap } from '../logic/modes';
import { oDiDuoc } from '../logic/rules';
import type { TrangThai } from '../logic/state';
import { type CanhVe, tinhBoCuc, veBan } from './render';

interface Trang {
  tieuDe: string;
  canh: () => CanhVe;
  chu: string;
}

function banMau(sua: (s: TrangThai) => void): TrangThai {
  const s = vanTap();
  s.dich = [];
  for (const k of Object.keys(s.o)) if (s.o[k] === 'vuc') s.o[k] = 'dat';
  sua(s);
  return s;
}

const TRANG: Trang[] = [
  {
    tieuDe: '1 · Đi',
    canh: () => {
      const s = banMau((s) => {
        s.nguoiChoi.vi = { q: 0, r: 1 };
        s.o[khoa({ q: 1, r: 0 })] = 'vuc';
        s.o[khoa({ q: -2, r: 0 })] = 'vuc';
      });
      return { s, chon: { q: 0, r: 0 }, diDuoc: oDiDuoc(s), mucNem: [] };
    },
    chu: `Mỗi lượt làm <b>đúng 1 việc</b>. Chạm ô sáng cạnh mình (viền vàng hiện ra), chạm lần nữa để đi.
      Ô đen là <b>vực</b>: rơi vào là chết. Ô vàng có bậc là <b>cầu thang</b>: đi vào là xuống tầng.
      Qua 8 tầng là thắng. Game tự lưu sau mỗi nước — tắt app lúc nào cũng được.`,
  },
  {
    tieuDe: '2 · Né và đẩy',
    canh: () => {
      const s = banMau((s) => {
        s.nguoiChoi.vi = { q: 0, r: 1 };
        s.o['0,-1'] = 'vuc';
        s.dich = [{ id: 1, loai: 'kiem', vi: { q: 0, r: 0 }, mau: 1, bao: { kieu: 'chem', huong: 1 }, hoiChieu: 0 }];
      });
      return { s, chon: { q: 0, r: 0 }, diDuoc: [], mucNem: [] };
    },
    chu: `Địch <b>báo trước</b> đòn: ô đỏ có ✕ và mũi tên. Đòn đánh vào <b>ô</b>, không đánh vào người —
      bước ra khỏi ô đỏ là né. Chạm địch kề bên để <b>đẩy</b> nó lùi 1 ô: xuống vực là chết, va mép bàn hoặc
      va địch khác thì mất máu. Đẩy địch vào ô đỏ của đồng bọn cũng được.`,
  },
  {
    tieuDe: '3 · Ném giáo',
    canh: () => {
      const s = banMau((s) => {
        s.nguoiChoi.vi = { q: 0, r: 2 };
        s.dich = [{ id: 1, loai: 'cung', vi: { q: 0, r: -1 }, mau: 1, bao: null, hoiChieu: 0 }];
      });
      return { s, chon: { q: 0, r: -1 }, diDuoc: [], mucNem: [{ q: 0, r: -1 }] };
    },
    chu: `Bấm <b>Giáo</b> rồi chạm địch có vòng vàng (thẳng hàng, trong 3 ô, không bị chắn): 1 sát thương.
      Giáo rơi tại đó — đi tới để nhặt. Bấm <b>Hoàn tác</b> để rút lại nước vừa đi, 1 lần mỗi tầng.
      Giết hết địch rồi mới xuống cầu thang thì được chọn nâng cấp.`,
  },
];

export function manHinhCachChoi(app: HTMLElement, veTrangChinh: () => void, choiTap: () => void, trang = 0): void {
  const t = TRANG[trang];
  const cuoi = trang === TRANG.length - 1;
  app.innerHTML = `
    <div class="thanh-tren"><div>Cách chơi</div><div class="mo">${t.tieuDe}</div>
      <button class="nut-nho" data-nut="dong" aria-label="Đóng">✕</button></div>
    <div class="vung-ban hinh"><canvas></canvas></div>
    <p class="huong-dan">${t.chu}</p>
    <div class="vung-duoi">
      <div class="hang-nut">
        <button class="nut" data-nut="lui" ${trang === 0 ? 'disabled' : ''}>Quay lại</button>
        <button class="nut nut-chinh" data-nut="tien">${cuoi ? 'Chơi tầng tập' : 'Tiếp'}</button>
      </div>
    </div>`;
  const vung = app.querySelector<HTMLDivElement>('.vung-ban')!;
  const canvas = app.querySelector('canvas')!;
  const r = vung.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  canvas.style.width = `${r.width}px`;
  canvas.style.height = `${r.height}px`;
  canvas.width = Math.round(r.width * dpr);
  canvas.height = Math.round(r.height * dpr);
  const ctx = canvas.getContext('2d')!;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  veBan(ctx, tinhBoCuc(r.width, r.height), t.canh());

  app.querySelector('[data-nut="dong"]')!.addEventListener('click', veTrangChinh);
  app.querySelector('[data-nut="lui"]')!.addEventListener('click', () =>
    manHinhCachChoi(app, veTrangChinh, choiTap, trang - 1),
  );
  app.querySelector('[data-nut="tien"]')!.addEventListener('click', () =>
    cuoi ? choiTap() : manHinhCachChoi(app, veTrangChinh, choiTap, trang + 1),
  );
}
