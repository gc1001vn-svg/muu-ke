import { TEN_GAME, PHIEN_BAN } from '../thong-tin';
import type { Hex } from '../logic/hex';
import { taoVanMoi } from '../logic/levelgen';
import { conNuoc, mucNemDuoc, oDiDuoc, oLuotDuoc, tinhDiem } from '../logic/rules';
import { SO_TANG, type HanhDong, type LoaiNangCap, type TrangThai } from '../logic/state';
import { TEN_NANG_CAP, coNangCap, tamGiao } from '../logic/upgrades';
import { coTheHoanTac, hoanTac, thucHien } from '../logic/undo';
import { type DuLieuLuu, ghiLuu } from '../save';
import { type CheDo, xuLyCham } from './input';
import { type BoCuc, oTaiDiem, tinhBoCuc, veBan } from './render';

const seedMoi = () => (Date.now() ^ (Math.random() * 0x7fffffff)) >>> 0;

function batDauVanMoi(app: HTMLElement, d: DuLieuLuu): void {
  d.van = taoVanMoi(seedMoi());
  d.truoc = null;
  ghiLuu(d);
  manHinhTran(app, d);
}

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
    batDauVanMoi(app, d);
  });
}

function traiTim(s: TrangThai): string {
  const { mau, mauToiDa } = s.nguoiChoi;
  const giap = s.tangNay.giapCon ? '<span class="giap" aria-label="Giáp">⛨</span>' : '';
  return '♥'.repeat(mau) + '<span class="mat">♡</span>'.repeat(Math.max(0, mauToiDa - mau)) + giap;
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
        <button class="nut" data-nut="giao">Giáo</button>
        <button class="nut" data-nut="luot">Lướt</button>
        <button class="nut" data-nut="hoanTac">Hoàn tác</button>
      </div>
      <div class="bang-nang-cap"></div>
    </div>
  `;
  const $ = <T extends HTMLElement>(c: string) => app.querySelector<T>(c)!;
  const vungBan = $<HTMLDivElement>('.vung-ban');
  const canvas = $<HTMLCanvasElement>('canvas');
  const ctx = canvas.getContext('2d')!;
  const oGoiY = $<HTMLDivElement>('.goi-y');
  const hangNut = $<HTMLDivElement>('.hang-nut');
  const bangNangCap = $<HTMLDivElement>('.bang-nang-cap');
  const nutGiao = $<HTMLButtonElement>('[data-nut="giao"]');
  const nutLuot = $<HTMLButtonElement>('[data-nut="luot"]');
  const nutHoanTac = $<HTMLButtonElement>('[data-nut="hoanTac"]');

  let chon: Hex | null = null;
  let cheDo: CheDo = 'thuong';
  let chonNangCap: LoaiNangCap | null = null;
  let boCuc: BoCuc = tinhBoCuc(1, 1);

  const goiYMacDinh = (s: TrangThai): string => {
    if (s.choChon) return 'Đã giết hết địch! Chọn 1 nâng cấp';
    if (cheDo === 'giao') return mucNemDuoc(s).length ? `Chạm địch có vòng vàng để ném (tầm ${tamGiao(s)})` : 'Không có địch trong tầm giáo';
    if (cheDo === 'luot') return oLuotDuoc(s).length ? 'Chạm ô sáng để lướt 2 ô' : 'Không lướt được hướng nào';
    if (!conNuoc(s)) return 'Bị vây kín — chạm vào mình để đứng chờ';
    return 'Chạm ô sáng để đi, chạm địch kề bên để đẩy';
  };

  const ve = () => {
    const s = d.van;
    if (!s || !vungBan.isConnected) return; // đã rời màn trận
    $('.tang').textContent = `Tầng ${s.tang}/${SO_TANG}`;
    $('.mau').innerHTML = traiTim(s);

    const cam = !s.nguoiChoi.giao;
    nutGiao.textContent = cam ? (cheDo === 'giao' ? 'Huỷ ném' : 'Giáo') : 'Nhặt giáo';
    nutGiao.disabled = !cam || !!s.choChon;
    nutGiao.classList.toggle('dang-bat', cheDo === 'giao');
    nutLuot.hidden = !coNangCap(s, 'luot');
    nutLuot.disabled = s.tangNay.daLuot || !!s.choChon;
    nutLuot.textContent = s.tangNay.daLuot ? 'Lướt (đã dùng)' : cheDo === 'luot' ? 'Huỷ lướt' : 'Lướt';
    nutLuot.classList.toggle('dang-bat', cheDo === 'luot');
    nutHoanTac.disabled = !coTheHoanTac({ van: s, truoc: d.truoc }) || !!s.choChon;
    nutHoanTac.textContent = s.tangNay.daHoanTac ? 'Hoàn tác (đã dùng)' : 'Hoàn tác';

    // Bảng chọn nâng cấp thay cho hàng nút.
    hangNut.hidden = !!s.choChon;
    bangNangCap.hidden = !s.choChon;
    if (s.choChon) {
      bangNangCap.innerHTML = s.choChon
        .map(
          (l) => `<button class="nut nut-nang-cap ${chonNangCap === l ? 'dang-bat' : ''}" data-nang-cap="${l}">
            <b>${TEN_NANG_CAP[l].ten}</b><small>${TEN_NANG_CAP[l].moTa}</small></button>`,
        )
        .join('');
    }

    const diDuoc = cheDo === 'luot' ? oLuotDuoc(s) : cheDo === 'thuong' && !s.choChon ? oDiDuoc(s) : [];
    const mucNem = cheDo === 'giao' ? mucNemDuoc(s) : [];
    veBan(ctx, boCuc, { s, chon, diDuoc, mucNem });
  };

  const lam = (a: HanhDong) => {
    const l = thucHien({ van: d.van!, truoc: d.truoc }, a);
    d.van = l.van;
    d.truoc = l.truoc;
    ghiLuu(d); // tự lưu sau mỗi hành động
    chon = null;
    cheDo = 'thuong';
    chonNangCap = null;
    if (d.van.ketQua !== 'dangChoi') return ketThuc(app, d);
    oGoiY.textContent = goiYMacDinh(d.van);
    ve();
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
    if (!s || s.ketQua !== 'dangChoi' || s.choChon) return;
    const r = canvas.getBoundingClientRect();
    const o = oTaiDiem(boCuc, e.clientX - r.left, e.clientY - r.top);
    const pu = xuLyCham(s, chon, o, d.caiDat.chamHaiLan, cheDo);
    if (pu.loai === 'lam') return lam(pu.hanhDong);
    chon = pu.loai === 'chon' ? pu.o : null;
    oGoiY.textContent = pu.goiY || goiYMacDinh(s);
    ve();
  });

  const doiCheDo = (moi: CheDo) => {
    cheDo = cheDo === moi ? 'thuong' : moi;
    chon = null;
    oGoiY.textContent = goiYMacDinh(d.van!);
    ve();
  };
  nutGiao.addEventListener('click', () => doiCheDo('giao'));
  nutLuot.addEventListener('click', () => doiCheDo('luot'));
  nutHoanTac.addEventListener('click', () => {
    const l = hoanTac({ van: d.van!, truoc: d.truoc });
    d.van = l.van;
    d.truoc = l.truoc;
    ghiLuu(d);
    chon = null;
    cheDo = 'thuong';
    oGoiY.textContent = 'Đã hoàn tác nước vừa rồi';
    ve();
  });
  bangNangCap.addEventListener('click', (e) => {
    const nut = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-nang-cap]');
    if (!nut) return;
    const l = nut.dataset.nangCap as LoaiNangCap;
    if (d.caiDat.chamHaiLan && chonNangCap !== l) {
      chonNangCap = l;
      oGoiY.textContent = `${TEN_NANG_CAP[l].ten} — chạm lần nữa để chọn`;
      return ve();
    }
    lam({ kieu: 'chon', nangCap: l });
  });

  $('[data-nut="dung"]').addEventListener('click', () => manHinhChinh(app, d));
  oGoiY.textContent = goiYMacDinh(d.van!);
}

function ketThuc(app: HTMLElement, d: DuLieuLuu): void {
  const s = d.van!;
  const diem = tinhDiem(s);
  d.kyLuc = Math.max(d.kyLuc, diem);
  ghiLuu(d);
  const coHoanTac = s.ketQua === 'thua' && coTheHoanTac({ van: s, truoc: d.truoc });
  app.innerHTML = `
    <div class="tieu-de">
      <h1>${s.ketQua === 'thang' ? 'Thắng!' : 'Thua'}</h1>
      <p>Tầng ${s.ketQua === 'thang' ? SO_TANG : s.tang}/${SO_TANG} · Giết ${s.soDichGiet} địch</p>
      <p>Điểm: ${diem} · Kỷ lục: ${d.kyLuc}</p>
    </div>
    <div class="vung-nut">
      ${coHoanTac ? '<button class="nut" data-nut="hoanTac">Hoàn tác nước vừa rồi</button>' : ''}
      <button class="nut nut-chinh" data-nut="lai">Chơi lại</button>
      <button class="nut" data-nut="ve">Về màn hình chính</button>
    </div>
  `;
  const bo = () => {
    d.van = null;
    d.truoc = null;
    ghiLuu(d);
  };
  app.querySelector('[data-nut="hoanTac"]')?.addEventListener('click', () => {
    const l = hoanTac({ van: s, truoc: d.truoc });
    d.van = l.van;
    d.truoc = l.truoc;
    ghiLuu(d);
    manHinhTran(app, d);
  });
  app.querySelector('[data-nut="lai"]')!.addEventListener('click', () => batDauVanMoi(app, d));
  app.querySelector('[data-nut="ve"]')!.addEventListener('click', () => {
    bo();
    manHinhChinh(app, d);
  });
}
