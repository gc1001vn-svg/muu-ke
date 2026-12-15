// M4: ném giáo, lính bom, lính khiên, 6 nâng cấp, hoàn tác.
// Hướng: 0=(1,0) 1=(0,1) 2=(-1,1) 3=(-1,0) 4=(0,-1) 5=(1,-1).
import { describe, expect, it } from 'vitest';
import { apDung, buocNguoiChoi, kiemHanhDong, mucNemDuoc, oLuotDuoc } from '../src/logic/rules';
import { ba, conLayDuoc } from '../src/logic/upgrades';
import { coTheHoanTac, hoanTac, thucHien } from '../src/logic/undo';
import { loaiCoThe, taoTang, taoVanMoi } from '../src/logic/levelgen';
import { type Hex, khoa } from '../src/logic/hex';
import type { HanhDong, LoaiNangCap, TrangThai } from '../src/logic/state';
import { chem, dungBan, h } from './tro-giup';

const di = (s: TrangThai, toi: Hex) => apDung(s, { kieu: 'di', toi });
const hop = (s: TrangThai, a: HanhDong) => kiemHanhDong(s, a).hopLe;
const dich = (s: TrangThai, id: number) => s.dich.find((d) => d.id === id);

describe('Ném giáo', () => {
  it('trúng địch thẳng hàng trong tầm 3 → 1 sát thương, giáo rơi tại ô đó', () => {
    const s = dungBan({ nguoi: h(0, 0), dich: [{ id: 1, vi: h(3, 0) }] });
    const m = buocNguoiChoi(s, { kieu: 'nem', muc: h(3, 0) });
    expect(m.dich).toHaveLength(0);
    expect(m.soDichGiet).toBe(1);
    expect(m.nguoiChoi.giao).toEqual(h(3, 0));
  });
  it('ngoài tầm, không thẳng hàng, bị chắn, ô không có địch → không ném được', () => {
    const s = dungBan({ nguoi: h(0, 0), dich: [{ id: 1, vi: h(4, 0) }, { id: 2, vi: h(2, 1) }, { id: 3, vi: h(0, 2) }, { id: 4, vi: h(0, 3) }] });
    expect(hop(s, { kieu: 'nem', muc: h(4, 0) })).toBe(false); // xa 4
    expect(hop(s, { kieu: 'nem', muc: h(2, 1) })).toBe(false); // không thẳng hàng
    expect(hop(s, { kieu: 'nem', muc: h(0, 3) })).toBe(false); // lính 3 chắn
    expect(hop(s, { kieu: 'nem', muc: h(0, 2) })).toBe(true);
    expect(hop(s, { kieu: 'nem', muc: h(1, 0) })).toBe(false); // ô trống
    expect(mucNemDuoc(s)).toEqual([h(0, 2)]);
  });
  it('không cầm giáo thì không ném; đi vào ô có giáo thì nhặt lại', () => {
    const s = dungBan({ nguoi: h(0, 0), giao: h(1, 0), dich: [{ id: 1, vi: h(0, 3) }] });
    expect(hop(s, { kieu: 'nem', muc: h(0, 3) })).toBe(false);
    const m = di(s, h(1, 0));
    expect(m.nguoiChoi.giao).toBeNull();
  });
  it('giáo nằm dưới lính khiên còn sống → không đi vào nhặt được', () => {
    const s = dungBan({ nguoi: h(0, 0), dich: [{ id: 1, loai: 'khien', vi: h(2, 0) }] });
    const m = buocNguoiChoi(s, { kieu: 'nem', muc: h(2, 0) });
    expect(dich(m, 1)!.mau).toBe(1);
    expect(m.nguoiChoi.giao).toEqual(h(2, 0));
  });
  it('nâng cấp Giáo xa → tầm 4', () => {
    const s = dungBan({ nguoi: h(0, 0), nangCap: ['tamGiao'], dich: [{ id: 1, vi: h(4, 0) }] });
    expect(hop(s, { kieu: 'nem', muc: h(4, 0) })).toBe(true);
  });
  it('sang tầng mới thì giáo về tay', () => {
    const s = dungBan({ nguoi: h(0, -3), giao: h(3, 0), cauThang: h(0, -4), dich: [{ id: 1, vi: h(3, 0) }] });
    expect(di(s, h(0, -4)).nguoiChoi.giao).toBeNull();
  });
});

describe('Lính khiên', () => {
  it('2 máu, không đẩy được', () => {
    const s = dungBan({ nguoi: h(0, 0), dich: [{ id: 1, loai: 'khien', vi: h(1, 0) }] });
    expect(s.dich[0].mau).toBe(2);
    expect(hop(s, { kieu: 'day', muc: h(1, 0) })).toBe(false);
  });
  it('đẩy địch khác va vào lính khiên → cả hai mất 1 máu, khiên không dời', () => {
    const s = dungBan({ nguoi: h(-1, 0), dich: [{ id: 1, vi: h(0, 0) }, { id: 2, loai: 'khien', vi: h(1, 0) }] });
    const m = buocNguoiChoi(s, { kieu: 'day', muc: h(0, 0) });
    expect(dich(m, 1)).toBeUndefined();
    expect(dich(m, 2)).toMatchObject({ vi: h(1, 0), mau: 1 });
  });
  it('như lính kiếm: kề thì báo chém', () => {
    const s = dungBan({ nguoi: h(-1, 0), dich: [{ id: 1, loai: 'khien', vi: h(2, 0) }] });
    expect(dich(di(s, h(0, 0)), 1)).toMatchObject({ vi: h(1, 0), bao: chem(3) });
  });
});

describe('Lính bom', () => {
  const bomBan = (nguoi: Hex, vi: Hex, hoiChieu = 0) =>
    dungBan({ nguoi, dich: [{ id: 1, loai: 'bom', vi, hoiChieu }] });

  it('trong tầm 3 → ném bom vào ô người chơi đang đứng, đếm ngược 2', () => {
    const m = di(bomBan(h(-1, 0), h(2, 0)), h(0, 0));
    expect(m.bom).toEqual([{ vi: h(0, 0), hen: 2 }]);
    expect(dich(m, 1)!.hoiChieu).toBe(2);
  });
  it('bom vừa ném: lượt sau chưa nổ (còn 1), đi 2 bước ra khỏi vùng nổ là né được', () => {
    let s = dungBan({ nguoi: h(0, 0), bom: [{ vi: h(0, 0), hen: 2 }], dich: [{ id: 1, loai: 'bom', vi: h(4, -4), hoiChieu: 2 }] });
    s = di(s, h(-1, 0));
    expect(s.bom).toEqual([{ vi: h(0, 0), hen: 1 }]);
    expect(s.nguoiChoi.mau).toBe(3);
    s = di(s, h(-2, 0));
    expect(s.bom).toHaveLength(0);
    expect(s.nguoiChoi.mau).toBe(3);
  });
  it('bom đến hạn nổ: đứng trong bán kính 1 → mất 1 máu', () => {
    const s = dungBan({ nguoi: h(0, 0), bom: [{ vi: h(1, 0), hen: 1 }], dich: [{ id: 1, loai: 'bom', vi: h(4, -4), hoiChieu: 2 }] });
    const m = di(s, h(0, 1)); // (0,1) kề (1,0) → vẫn trong vùng nổ
    expect(m.nguoiChoi.mau).toBe(2);
    expect(m.bom).toHaveLength(0);
  });
  it('chạy ra ngoài bán kính → không sao', () => {
    const s = dungBan({ nguoi: h(0, 0), bom: [{ vi: h(1, 0), hen: 1 }], dich: [{ id: 1, loai: 'bom', vi: h(4, -4), hoiChieu: 2 }] });
    expect(di(s, h(-1, 0)).nguoiChoi.mau).toBe(3);
  });
  it('nổ trúng mọi đơn vị, kể cả địch và chính lính bom', () => {
    const s = dungBan({
      nguoi: h(-3, 0),
      bom: [{ vi: h(1, 0), hen: 1 }],
      dich: [{ id: 1, loai: 'bom', vi: h(2, 0), hoiChieu: 2 }, { id: 2, loai: 'khien', vi: h(1, 1) }, { id: 3, vi: h(1, 0) }],
    });
    const m = di(s, h(-4, 0));
    expect(dich(m, 1)).toBeUndefined();
    expect(dich(m, 3)).toBeUndefined();
    expect(dich(m, 2)!.mau).toBe(1);
    expect(m.soDichGiet).toBe(2);
  });
  it('bom vẫn nổ dù lính bom đã chết', () => {
    const s = dungBan({ nguoi: h(0, 0), bom: [{ vi: h(0, 0), hen: 1 }], vuc: [h(2, 0)], dich: [{ id: 1, loai: 'bom', vi: h(1, 0) }] });
    const m = apDung(s, { kieu: 'day', muc: h(1, 0) }); // đẩy lính bom xuống vực, mình vẫn đứng trên bom
    expect(m.dich).toHaveLength(0);
    expect(m.nguoiChoi.mau).toBe(2);
  });
  it('hồi chiêu: nghỉ 2 lượt rồi mới ném tiếp', () => {
    let s = bomBan(h(-1, 0), h(2, 0));
    const nem: boolean[] = [];
    const cho = [h(0, 0), h(-1, 0), h(0, 0), h(-1, 0), h(0, 0), h(-1, 0), h(0, 0)];
    for (const toi of cho) {
      s = di({ ...s, nguoiChoi: { ...s.nguoiChoi, mau: 3 } }, toi);
      nem.push(s.bom.some((b) => b.hen === 2)); // quả bom vừa ném lượt này
    }
    expect(nem).toEqual([true, false, false, true, false, false, true]);
  });
  it('ngoài tầm 3 → không ném, đi lại gần', () => {
    const s = bomBan(h(-3, 0), h(3, 0));
    const m = di(s, h(-4, 0));
    expect(m.bom).toHaveLength(0);
    expect(dich(m, 1)!.vi).not.toEqual(h(3, 0));
  });
  it('xuất hiện từ tầng 3; lính khiên từ tầng 5', () => {
    expect(loaiCoThe(2)).toEqual(['kiem', 'cung']);
    expect(loaiCoThe(3)).toEqual(['kiem', 'cung', 'bom']);
    expect(loaiCoThe(5)).toEqual(['kiem', 'cung', 'bom', 'khien']);
    for (let seed = 1; seed <= 100; seed++) {
      for (const t of [1, 2]) expect(taoTang(seed, t).dich.every((d) => d.loai === 'kiem' || d.loai === 'cung')).toBe(true);
      for (const t of [3, 4]) expect(taoTang(seed, t).dich.some((d) => d.loai === 'khien')).toBe(false);
    }
  });
});

describe('Nâng cấp', () => {
  const qua = (o: Partial<Parameters<typeof dungBan>[0]> = {}) =>
    di(dungBan({ nguoi: h(0, -3), cauThang: h(0, -4), ...o }), h(0, -4));
  const chon = (s: TrangThai, l: LoaiNangCap) => apDung({ ...s, choChon: [l] }, { kieu: 'chon', nangCap: l });

  it('3 lựa chọn khác nhau, tất định theo seed; chưa chọn thì không làm gì được', () => {
    const m = qua();
    expect(new Set(m.choChon).size).toBe(3);
    expect(qua().choChon).toEqual(m.choChon);
    expect(hop(m, { kieu: 'di', toi: { q: m.nguoiChoi.vi.q, r: m.nguoiChoi.vi.r + 1 } })).toBe(false);
  });
  it('chọn nâng cấp không tốn lượt (địch không đi)', () => {
    const m = qua();
    const sau = apDung(m, { kieu: 'chon', nangCap: m.choChon![0] });
    expect(sau.choChon).toBeNull();
    expect(sau.dich).toEqual(m.dich);
    expect(sau.luot).toBe(m.luot);
  });
  it('+1 máu tối đa và hồi 1, tới 5 thì thôi không cho lấy nữa', () => {
    const s = dungBan({ nguoi: h(0, 0), mau: 2, mauToiDa: 4 });
    const m = chon(s, 'mauToiDa');
    expect(m.nguoiChoi).toMatchObject({ mau: 3, mauToiDa: 5 });
    expect(conLayDuoc(m)).not.toContain('mauToiDa');
  });
  it('hồi đầy máu, lấy được nhiều lần', () => {
    const m = chon(chon(dungBan({ nguoi: h(0, 0), mau: 1 }), 'hoiDay'), 'hoiDay');
    expect(m.nguoiChoi.mau).toBe(3);
    expect(conLayDuoc(m)).toContain('hoiDay');
  });
  it('loại chỉ lấy 1 lần thì không ra lại', () => {
    const m = chon(dungBan({ nguoi: h(0, 0) }), 'giap');
    expect(conLayDuoc(m)).not.toContain('giap');
    expect(ba({ ...m, nangCap: ['giap', 'luot', 'dayManh', 'tamGiao'] })).not.toContain('luot');
  });
  it('Đẩy mạnh: lùi 2 ô; ô thứ 2 là vực thì rơi; ô thứ 2 bị chặn thì lùi 1 rồi va', () => {
    const dm = { nangCap: ['dayManh'] as LoaiNangCap[] };
    let m = buocNguoiChoi(dungBan({ nguoi: h(0, 0), dich: [{ id: 1, vi: h(1, 0), mau: 2 }], ...dm }), { kieu: 'day', muc: h(1, 0) });
    expect(dich(m, 1)!.vi).toEqual(h(3, 0));
    m = buocNguoiChoi(dungBan({ nguoi: h(0, 0), vuc: [h(3, 0)], dich: [{ id: 1, vi: h(1, 0) }], ...dm }), { kieu: 'day', muc: h(1, 0) });
    expect(m.dich).toHaveLength(0);
    m = buocNguoiChoi(dungBan({ nguoi: h(0, 0), dich: [{ id: 1, vi: h(1, 0), mau: 2 }, { id: 2, vi: h(3, 0), mau: 2 }], ...dm }), { kieu: 'day', muc: h(1, 0) });
    expect(dich(m, 1)).toMatchObject({ vi: h(2, 0), mau: 1 });
    expect(dich(m, 2)).toMatchObject({ vi: h(3, 0), mau: 1 });
  });
  it('Lướt: thẳng 2 ô, ô giữa phải trống, 1 lần mỗi tầng, nhặt giáo trên đường', () => {
    const s = dungBan({ nguoi: h(0, 0), nangCap: ['luot'], giao: h(1, 0), vuc: [h(0, 1)], dich: [{ id: 1, vi: h(-1, 0) }] });
    expect(hop(s, { kieu: 'luot', toi: h(2, 0) })).toBe(true);
    expect(hop(s, { kieu: 'luot', toi: h(0, 2) })).toBe(false); // giữa là vực
    expect(hop(s, { kieu: 'luot', toi: h(-2, 0) })).toBe(false); // giữa có địch
    expect(hop(s, { kieu: 'luot', toi: h(2, -1) })).toBe(false); // không thẳng
    expect(oLuotDuoc(s).map(khoa).sort()).toEqual(['0,-2', '2,-2', '2,0', '-2,2'].sort());
    const m = apDung(s, { kieu: 'luot', toi: h(2, 0) });
    expect(m.nguoiChoi.vi).toEqual(h(2, 0));
    expect(m.nguoiChoi.giao).toBeNull();
    expect(hop(m, { kieu: 'luot', toi: h(4, 0) })).toBe(false);
    expect(hop(dungBan({ nguoi: h(0, 0) }), { kieu: 'luot', toi: h(2, 0) })).toBe(false); // chưa có nâng cấp
  });
  it('Giáp: chặn sát thương đầu tiên mỗi tầng, đòn thứ hai vẫn ăn', () => {
    const s = dungBan({
      nguoi: h(0, 0),
      giapCon: true,
      nangCap: ['giap'],
      dich: [{ id: 1, vi: h(1, 0), bao: chem(3) }, { id: 2, vi: h(-1, 1), bao: { kieu: 'chem', huong: 5 } }, { id: 3, vi: h(0, -1), mau: 2 }],
    });
    const m = apDung(s, { kieu: 'day', muc: h(0, -1) });
    expect(m.nguoiChoi.mau).toBe(2);
    expect(m.tangNay.giapCon).toBe(false);
    // Sang tầng mới thì giáp có lại.
    const t = di(dungBan({ nguoi: h(0, -3), cauThang: h(0, -4), nangCap: ['giap'], dich: [{ id: 1, vi: h(3, 0) }] }), h(0, -4));
    expect(t.tangNay.giapCon).toBe(true);
  });
});

describe('Hoàn tác', () => {
  it('quay lại đúng trạng thái trước hành động, 1 lần mỗi tầng', () => {
    const s = dungBan({ nguoi: h(0, 0), dich: [{ id: 1, vi: h(1, 0), bao: chem(3) }, { id: 2, vi: h(-1, 0), mau: 2 }] });
    let l = thucHien({ van: s, truoc: null }, { kieu: 'day', muc: h(-1, 0) });
    expect(l.van.nguoiChoi.mau).toBe(2);
    expect(coTheHoanTac(l)).toBe(true);
    l = hoanTac(l);
    expect({ ...l.van, tangNay: s.tangNay }).toEqual(s);
    expect(coTheHoanTac(l)).toBe(false);
    l = thucHien(l, { kieu: 'di', toi: h(0, 1) });
    expect(coTheHoanTac(l)).toBe(false); // đã dùng ở tầng này
  });
  it('hoàn tác được cả nước làm mình thua', () => {
    const s = dungBan({ nguoi: h(0, 0), mau: 1, dich: [{ id: 1, vi: h(1, 0), bao: chem(3) }, { id: 2, vi: h(-1, 0), mau: 2 }] });
    const l = thucHien({ van: s, truoc: null }, { kieu: 'day', muc: h(-1, 0) });
    expect(l.van.ketQua).toBe('thua');
    expect(hoanTac(l).van.ketQua).toBe('dangChoi');
  });
  it('không hoàn tác qua tầng, không hoàn tác việc chọn nâng cấp', () => {
    const s = dungBan({ nguoi: h(0, -3), cauThang: h(0, -4) });
    let l = thucHien({ van: s, truoc: null }, { kieu: 'di', toi: h(0, -4) });
    expect(coTheHoanTac(l)).toBe(false);
    l = thucHien(l, { kieu: 'chon', nangCap: l.van.choChon![0] });
    expect(coTheHoanTac(l)).toBe(false);
  });
  it('hành động không hợp lệ không ghi lịch sử', () => {
    const l = { van: taoVanMoi(3), truoc: null };
    expect(thucHien(l, { kieu: 'di', toi: h(9, 9) })).toBe(l);
  });
});

describe('Bị vây kín', () => {
  it('không còn nước nào → được đứng chờ; còn nước thì không', () => {
    // Đứng ở góc (4,-4): 3 ô kề trong bàn đều là lính khiên; không có giáo trên tay.
    const vay = dungBan({
      nguoi: h(4, -4),
      giao: h(0, 0),
      dich: [{ id: 1, loai: 'khien', vi: h(3, -4) }, { id: 2, loai: 'khien', vi: h(3, -3) }, { id: 3, loai: 'khien', vi: h(4, -3) }],
    });
    expect(hop(vay, { kieu: 'cho' })).toBe(true);
    const m = apDung(vay, { kieu: 'cho' });
    expect(m.luot).toBe(1);
    expect(m.dich.every((d) => d.bao !== null)).toBe(true);
    expect(hop(dungBan({ nguoi: h(0, 0) }), { kieu: 'cho' })).toBe(false);
  });
});
