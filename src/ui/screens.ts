import { TEN_GAME, PHIEN_BAN } from '../thong-tin';
import type { Hex } from '../logic/hex';
import { taoVanMoi } from '../logic/levelgen';
import { apDung, oDiDuoc, tinhDiem } from '../logic/rules';
import { SO_TANG, type TrangThai } from '../logic/state';
import { type DuLieuLuu, ghiLuu } from '../save';
import { xuLyCham } from './input';
import { type BoCuc, oTaiDiem, tinhBoCuc, veBan } from './render';

export function manHinhChinh(app: HTMLElement, d: DuLieuLuu): void {
  const dangDo = d.van && d.van.ketQua === 'dangChoi';
  app.innerHTML = `
    <div class="tieu-de">
      <h1>${TEN_GAME}</h1>
      <p>Chiến thuật theo lượt · chơi không cần mạng</p>
      ${d.kyLuc ? `<p>Kỷ lục: ${d.kyLuc}</p>` : ''}
    </div>
    <div class="vung-nut">
      ${dangDo ? `<button class="nut nut-chinh" data-nut="tiep">Chơi tiếp · Tầng ${d.van!.tang}/${SO_TANG}</button>` : ''}
      <button class="nut ${dangDo ? '' : 'nut-chinh'}" data-nut="moi">Ván mới</button>
      <div class="chan">Phiên bản ${PHIEN_BAN}</div>
    </div>
  `;
  app.querySelector('[data-nut="tiep"]')?.addEventListener('click', () => manHinhTran(app, d));
  app.querySelector('[data-nut="moi"]')!.addEventListener('click', () => {
    if (dangDo && !confirm('Bỏ ván đang chơi để bắt đầu ván mới?')) return;
    d.van = taoVanMoi((Date.now() ^ (Math.random() * 0x7fffffff)) >>> 0);
    ghiLuu(d);
    manHinhTran(app, d);
  });
}

function traiTim(s: TrangThai): string {
  const { mau, mauToiDa } = s.nguoiChoi;
  return '♥'.repeat(mau) + '<span class="mat">♡</span>'.repeat(Math.max(0, mauToiDa - mau));
}

export function manHinhTran(app: HTMLElement, d: DuLieuLuu): void {
  app.innerHTML = `
    <div class="thanh-tren">
      <div class="tang"></div>
      <div class="mau" aria-label="Máu"></div>
      <button class="nut-nho" data-nut="dung" aria-label="Tạm dừng">⏸</button>
    </div>
    <div class="vung-ban"><canvas></canvas></div>
    <div class="vung-duoi">
      <div class="goi-y"></div>
      <div class="hang-nut">
        <button class="nut" disabled>Giáo</button>
        <button class="nut" disabled>Hoàn tác</button>
      </div>
    </div>
  `;
  const vungBan = app.querySelector<HTMLDivElement>('.vung-ban')!;
  const canvas = app.querySelector('canvas')!;
  const ctx = canvas.getContext('2d')!;
  const oTang = app.querySelector<HTMLDivElement>('.tang')!;
  const oMau = app.querySelector<HTMLDivElement>('.mau')!;
  const oGoiY = app.querySelector<HTMLDivElement>('.goi-y')!;

  let chon: Hex | null = null;
  let boCuc: BoCuc = tinhBoCuc(1, 1);

  const ve = () => {
    const s = d.van;
    if (!s || !vungBan.isConnected) return; // đã rời màn trận
    oTang.textContent = `Tầng ${s.tang}/${SO_TANG}`;
    oMau.innerHTML = traiTim(s);
    veBan(ctx, boCuc, { s, chon, diDuoc: oDiDuoc(s) });
  };

  const doKichThuoc = () => {
    if (!vungBan.isConnected) return quanSat.disconnect();
    const r = vungBan.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    boCuc = tinhBoCuc(r.width, r.height);
    canvas.style.width = `${r.width}px`;
    canvas.style.height = `${r.height}px`;
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ve();
  };
  const quanSat = new ResizeObserver(doKichThuoc);
  quanSat.observe(vungBan);

  canvas.addEventListener('pointerup', (e) => {
    const s = d.van;
    if (!s || s.ketQua !== 'dangChoi') return;
    const r = canvas.getBoundingClientRect();
    const o = oTaiDiem(boCuc, e.clientX - r.left, e.clientY - r.top);
    const pu = xuLyCham(s, chon, o, d.caiDat.chamHaiLan);
    if (pu.loai === 'chon') {
      chon = pu.o;
      oGoiY.textContent = pu.goiY;
    } else if (pu.loai === 'bo') {
      chon = null;
      oGoiY.textContent = pu.goiY;
    } else {
      chon = null;
      const tangCu = s.tang;
      d.van = apDung(s, pu.hanhDong);
      ghiLuu(d); // tự lưu sau mỗi hành động
      oGoiY.textContent = d.van.tang !== tangCu ? `Xuống tầng ${d.van.tang}` : '';
      if (d.van.ketQua !== 'dangChoi') return ketThuc(app, d);
    }
    ve();
  });

  app.querySelector('[data-nut="dung"]')!.addEventListener('click', () => manHinhChinh(app, d));
  oGoiY.textContent = 'Chạm ô sáng để đi, chạm địch kề bên để đẩy';
}

function ketThuc(app: HTMLElement, d: DuLieuLuu): void {
  const s = d.van!;
  const diem = tinhDiem(s);
  d.kyLuc = Math.max(d.kyLuc, diem);
  d.van = null;
  ghiLuu(d);
  app.innerHTML = `
    <div class="tieu-de">
      <h1>${s.ketQua === 'thang' ? 'Thắng!' : 'Thua'}</h1>
      <p>Tầng ${s.ketQua === 'thang' ? SO_TANG : s.tang}/${SO_TANG} · Giết ${s.soDichGiet} địch</p>
      <p>Điểm: ${diem} · Kỷ lục: ${d.kyLuc}</p>
    </div>
    <div class="vung-nut">
      <button class="nut nut-chinh" data-nut="ve">Về màn hình chính</button>
    </div>
  `;
  app.querySelector('[data-nut="ve"]')!.addEventListener('click', () => manHinhChinh(app, d));
}
