import { TEN_GAME, PHIEN_BAN } from '../thong-tin';
import type { Hex } from '../logic/hex';
import { taoVanMoi } from '../logic/levelgen';
import { conNuoc, mucNemDuoc, oDiDuoc, oLuotDuoc, tinhDiem } from '../logic/rules';
import { SO_TANG, type HanhDong, type LoaiNangCap, type TrangThai } from '../logic/state';
import { TEN_NANG_CAP, coNangCap, tamGiao } from '../logic/upgrades';
import { coTheHoanTac, hoanTac, thucHien } from '../logic/undo';
import { type DuLieuLuu, duLieuTrong, ghiLuu, xoaHet } from '../save';
import { seedNgay, tenNgay, vanNgay, vanTap } from '../logic/modes';
import { manHinhCachChoi } from './howto';
import { type CheDo, xuLyCham } from './input';
import { type BoCuc, oTaiDiem, tinhBoCuc, veBan } from './render';

const seedMoi = () => (Date.now() ^ (Math.random() * 0x7fffffff)) >>> 0;

function batDau(app: HTMLElement, d: DuLieuLuu, van: TrangThai): void {
  d.van = van;
  d.truoc = null;
  ghiLuu(d);
  manHinhTran(app, d);
}

const vanCungLoai = (s: TrangThai): TrangThai =>
  s.loaiVan === 'tap' ? vanTap() : s.loaiVan === 'ngay' ? vanNgay(new Date()) : taoVanMoi(seedMoi());

const tenLoai = (s: TrangThai): string =>
  s.loaiVan === 'tap' ? 'Tầng tập' : s.loaiVan === 'ngay' ? `Thử thách ${tenNgay(s.seed)}` : `Tầng ${s.tang}/${SO_TANG}`;

export function manHinhChinh(app: HTMLElement, d: DuLieuLuu): void {
  const dangDo = d.van && d.van.ketQua === 'dangChoi';
  const homNay = seedNgay(new Date());
  const kyLucHomNay = d.kyLucNgay?.ngay === homNay ? d.kyLucNgay.diem : null;
  app.innerHTML = `
    <div class="tieu-de">
      <h1>${TEN_GAME}</h1>
      <p>Chiến thuật theo lượt · chơi không cần mạng</p>
      ${d.kyLuc ? `<p>Kỷ lục: ${d.kyLuc}</p>` : ''}
    </div>
    <div class="vung-nut">
      ${dangDo ? `<button class="nut nut-chinh" data-nut="tiep">Chơi tiếp · ${tenLoai(d.van!)}</button>` : ''}
      <button class="nut ${dangDo ? '' : 'nut-chinh'}" data-nut="moi">Ván mới</button>
      <button class="nut" data-nut="ngay">Thử thách hôm nay ${tenNgay(homNay)}${kyLucHomNay !== null ? ` · kỷ lục ${kyLucHomNay}` : ''}</button>
      <div class="hang-nut">
        <button class="nut" data-nut="cachChoi">Cách chơi</button>
        <button class="nut" data-nut="caiDat">Cài đặt</button>
      </div>
      <div class="chan">Phiên bản ${PHIEN_BAN}</div>
    </div>
  `;
  const boVanDo = () => !dangDo || confirm('Bỏ ván đang chơi?');
  const ve = () => manHinhChinh(app, d);
  app.querySelector('[data-nut="tiep"]')?.addEventListener('click', () => manHinhTran(app, d));
  app.querySelector('[data-nut="moi"]')!.addEventListener('click', () => boVanDo() && batDau(app, d, taoVanMoi(seedMoi())));
  app.querySelector('[data-nut="ngay"]')!.addEventListener('click', () => boVanDo() && batDau(app, d, vanNgay(new Date())));
  app.querySelector('[data-nut="cachChoi"]')!.addEventListener('click', () =>
    manHinhCachChoi(app, ve, () => boVanDo() && batDau(app, d, vanTap())),
  );
  app.querySelector('[data-nut="caiDat"]')!.addEventListener('click', () => manHinhCaiDat(app, d));
}

function manHinhCaiDat(app: HTMLElement, d: DuLieuLuu): void {
  app.innerHTML = `
    <div class="thanh-tren"><div>Cài đặt</div><div></div></div>
    <div class="tieu-de"><p>Chạm 2 lần để xác nhận giúp tránh bấm nhầm khi xe rung.</p></div>
    <div class="vung-nut">
      <button class="nut" data-nut="cham">Chạm 2 lần để xác nhận: <b>${d.caiDat.chamHaiLan ? 'BẬT' : 'TẮT'}</b></button>
      <button class="nut nut-nguy" data-nut="xoa">Xoá dữ liệu (ván dở, kỷ lục)</button>
      <button class="nut nut-chinh" data-nut="ve">Xong</button>
    </div>`;
  app.querySelector('[data-nut="cham"]')!.addEventListener('click', () => {
    d.caiDat.chamHaiLan = !d.caiDat.chamHaiLan;
    ghiLuu(d);
    manHinhCaiDat(app, d);
  });
  app.querySelector('[data-nut="xoa"]')!.addEventListener('click', () => {
    if (!confirm('Xoá ván đang chơi, kỷ lục và cài đặt? Không lấy lại được.')) return;
    xoaHet();
    Object.assign(d, duLieuTrong());
    manHinhChinh(app, d);
  });
  app.querySelector('[data-nut="ve"]')!.addEventListener('click', () => manHinhChinh(app, d));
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
    if (s.loaiVan === 'tap') {
      if (s.soDichGiet === 0) return 'Lính kiếm sắp chém ô bạn đứng. Chạm nó 2 lần để đẩy xuống vực!';
      if (s.dich.length) return 'Né đường tên đỏ. Bấm Giáo để ném khi cung thủ thẳng hàng trong 3 ô';
      return 'Giỏi! Đi tới cầu thang vàng để xong bài tập';
    }
    return 'Chạm ô sáng để đi, chạm địch kề bên để đẩy';
  };

  const ve = () => {
    const s = d.van;
    if (!s || !vungBan.isConnected) return; // đã rời màn trận
    $('.tang').textContent = s.loaiVan === 'tap' ? 'Tầng tập' : `Tầng ${s.tang}/${SO_TANG}`;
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
  const tap = s.loaiVan === 'tap';
  if (!tap) d.kyLuc = Math.max(d.kyLuc, diem);
  if (s.loaiVan === 'ngay') {
    const cu = d.kyLucNgay?.ngay === s.seed ? d.kyLucNgay.diem : 0;
    d.kyLucNgay = { ngay: s.seed, diem: Math.max(cu, diem) };
  }
  ghiLuu(d);
  const coHoanTac = s.ketQua === 'thua' && coTheHoanTac({ van: s, truoc: d.truoc });
  const tieuDe = tap ? (s.ketQua === 'thang' ? 'Xong bài tập!' : 'Thử lại nhé') : s.ketQua === 'thang' ? 'Thắng!' : 'Thua';
  const dong = tap
    ? `<p>${s.ketQua === 'thang' ? 'Bạn đã biết đi, đẩy và ném giáo. Vào ván thật thôi!' : 'Dùng Hoàn tác hoặc chơi lại tầng tập.'}</p>`
    : `<p>${s.loaiVan === 'ngay' ? `Thử thách ${tenNgay(s.seed)} · ` : ''}Tầng ${s.ketQua === 'thang' ? SO_TANG : s.tang}/${SO_TANG} · Giết ${s.soDichGiet} địch</p>
       <p>Điểm: ${diem} · Kỷ lục: ${d.kyLuc}${s.loaiVan === 'ngay' ? ` · Hôm nay: ${d.kyLucNgay!.diem}` : ''}</p>`;
  app.innerHTML = `
    <div class="tieu-de">
      <h1>${tieuDe}</h1>
      ${dong}
    </div>
    <div class="vung-nut">
      ${coHoanTac ? '<button class="nut" data-nut="hoanTac">Hoàn tác nước vừa rồi</button>' : ''}
      <button class="nut nut-chinh" data-nut="lai">${tap && s.ketQua === 'thang' ? 'Ván mới' : 'Chơi lại'}</button>
      <button class="nut" data-nut="ve">Về màn hình chính</button>
    </div>
  `;
  app.querySelector('[data-nut="hoanTac"]')?.addEventListener('click', () => {
    const l = hoanTac({ van: s, truoc: d.truoc });
    d.van = l.van;
    d.truoc = l.truoc;
    ghiLuu(d);
    manHinhTran(app, d);
  });
  app.querySelector('[data-nut="lai"]')!.addEventListener('click', () =>
    batDau(app, d, tap && s.ketQua === 'thang' ? taoVanMoi(seedMoi()) : vanCungLoai(s)),
  );
  app.querySelector('[data-nut="ve"]')!.addEventListener('click', () => {
    d.van = null;
    d.truoc = null;
    ghiLuu(d);
    manHinhChinh(app, d);
  });
}
