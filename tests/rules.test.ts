// Luật GAME_SPEC mục 3.2–3.4. Hướng: 0=(1,0) 1=(0,1) 2=(-1,1) 3=(-1,0) 4=(0,-1) 5=(1,-1).
import { describe, expect, it } from 'vitest';
import { apDung, buocNguoiChoi, kiemHanhDong, oDiDuoc, tinhDiem } from '../src/logic/rules';
import { taoTang, taoVanMoi } from '../src/logic/levelgen';
import { type Hex, khoa, khoangCach, langGieng } from '../src/logic/hex';
import type { TrangThai } from '../src/logic/state';
import { ban4, chem, dungBan, h } from './tro-giup';

const di = (s: TrangThai, toi: Hex) => apDung(s, { kieu: 'di', toi });
const day = (s: TrangThai, muc: Hex) => apDung(s, { kieu: 'day', muc });
/** Chỉ bước đẩy, chưa tới lượt địch. */
const chiDay = (s: TrangThai, muc: Hex) => buocNguoiChoi(s, { kieu: 'day', muc });
const dich = (s: TrangThai, id: number) => s.dich.find((d) => d.id === id);

describe('3.2 Đi', () => {
  it('đi sang ô kề trống', () => {
    const m = di(dungBan({ nguoi: h(0, 0) }), h(1, 0));
    expect(m.nguoiChoi.vi).toEqual(h(1, 0));
    expect(m.luot).toBe(1);
  });
  it('không đi vào vực', () => {
    const s = dungBan({ nguoi: h(0, 0), vuc: [h(-1, 0)] });
    expect(kiemHanhDong(s, { kieu: 'di', toi: h(-1, 0) }).hopLe).toBe(false);
    expect(di(s, h(-1, 0))).toBe(s);
  });
  it('không đi xa quá 1 ô, không ra ngoài bàn, không đứng yên', () => {
    const s = dungBan({ nguoi: h(4, -4) });
    expect(kiemHanhDong(s, { kieu: 'di', toi: h(2, -4) }).hopLe).toBe(false);
    expect(kiemHanhDong(s, { kieu: 'di', toi: h(5, -4) }).hopLe).toBe(false);
    expect(kiemHanhDong(s, { kieu: 'di', toi: h(4, -4) }).hopLe).toBe(false);
  });
  it('không đi vào ô có địch', () => {
    const s = dungBan({ nguoi: h(0, 0), dich: [{ id: 1, vi: h(1, 0) }] });
    expect(kiemHanhDong(s, { kieu: 'di', toi: h(1, 0) }).hopLe).toBe(false);
    expect(oDiDuoc(s).some((o) => khoa(o) === '1,0')).toBe(false);
  });
  it('hàm thuần: không sửa trạng thái cũ', () => {
    const s = dungBan({ nguoi: h(0, 0), dich: [{ id: 1, vi: h(1, 0), bao: chem(3) }] });
    const chup = JSON.stringify(s);
    day(s, h(1, 0));
    di(s, h(0, 1));
    expect(JSON.stringify(s)).toBe(chup);
  });
});

describe('3.2 Đẩy', () => {
  it('cả lượt: địch bị đẩy ra rồi lính kiếm lại tiến về và báo chém', () => {
    const m = day(dungBan({ nguoi: h(0, 0), dich: [{ id: 1, vi: h(0, 1), mau: 2 }] }), h(0, 1));
    expect(dich(m, 1)).toMatchObject({ vi: h(0, 1), bao: chem(4) });
  });
  it('địch lùi 1 ô theo hướng từ người chơi ra', () => {
    const m = chiDay(dungBan({ nguoi: h(0, 0), dich: [{ id: 1, vi: h(0, 1), mau: 2 }] }), h(0, 1));
    expect(dich(m, 1)!.vi).toEqual(h(0, 2));
    expect(dich(m, 1)!.mau).toBe(2);
  });
  it('đẩy vào vực → địch chết, tính 1 lần giết', () => {
    const s = dungBan({ nguoi: h(0, 0), vuc: [h(2, 0)], dich: [{ id: 1, vi: h(1, 0) }] });
    const m = day(s, h(1, 0));
    expect(m.dich).toHaveLength(0);
    expect(m.soDichGiet).toBe(1);
  });
  it('đẩy vào mép bàn → địch mất 1 máu, không di chuyển', () => {
    const s = dungBan({ nguoi: h(3, 0), dich: [{ id: 1, vi: h(4, 0), mau: 2 }] });
    const m = day(s, h(4, 0));
    expect(dich(m, 1)!.vi).toEqual(h(4, 0));
    expect(dich(m, 1)!.mau).toBe(1);
  });
  it('đẩy vào mép bàn, địch 1 máu → chết', () => {
    const m = day(dungBan({ nguoi: h(3, 0), dich: [{ id: 1, vi: h(4, 0) }] }), h(4, 0));
    expect(m.dich).toHaveLength(0);
    expect(m.soDichGiet).toBe(1);
  });
  it('đẩy vào địch khác → cả hai mất 1 máu, không ai di chuyển', () => {
    const s = dungBan({ nguoi: h(-2, 0), dich: [{ id: 1, vi: h(-1, 0), mau: 2 }, { id: 2, vi: h(0, 0), mau: 2 }] });
    const m = chiDay(s, h(-1, 0));
    expect(dich(m, 1)).toMatchObject({ vi: h(-1, 0), mau: 1 });
    expect(dich(m, 2)).toMatchObject({ vi: h(0, 0), mau: 1 });
  });
  it('đẩy vào địch khác, cả hai 1 máu → chết cả hai', () => {
    const s = dungBan({ nguoi: h(-2, 0), dich: [{ id: 1, vi: h(-1, 0) }, { id: 2, vi: h(0, 0) }] });
    const m = day(s, h(-1, 0));
    expect(m.dich).toHaveLength(0);
    expect(m.soDichGiet).toBe(2);
  });
  it('đẩy được lên ô cầu thang', () => {
    const s = dungBan({ nguoi: h(0, -2), cauThang: h(0, -4), dich: [{ id: 1, vi: h(0, -3) }] });
    expect(dich(chiDay(s, h(0, -3)), 1)!.vi).toEqual(h(0, -4));
  });
  it('không đẩy được địch không kề, hay ô trống', () => {
    const s = dungBan({ nguoi: h(0, 0), dich: [{ id: 1, vi: h(2, 0) }] });
    expect(kiemHanhDong(s, { kieu: 'day', muc: h(2, 0) }).hopLe).toBe(false);
    expect(kiemHanhDong(s, { kieu: 'day', muc: h(1, 0) }).hopLe).toBe(false);
  });
});

describe('3.4 Đòn đã báo đánh vào ô', () => {
  it('người chơi đứng yên chỗ bị nhắm → mất 1 máu', () => {
    // Lính kiếm 1 nhắm (0,0); người chơi đẩy lính 2 ở phía kia nên vẫn đứng (0,0).
    const s = dungBan({
      nguoi: h(0, 0),
      dich: [{ id: 1, vi: h(1, 0), bao: chem(3) }, { id: 2, vi: h(-1, 0), mau: 2 }],
    });
    expect(day(s, h(-1, 0)).nguoiChoi.mau).toBe(2);
  });
  it('người chơi đã né → đánh trượt', () => {
    const s = dungBan({ nguoi: h(0, 0), dich: [{ id: 1, vi: h(1, 0), bao: chem(3) }] });
    expect(di(s, h(-1, 0)).nguoiChoi.mau).toBe(3);
  });
  it('địch khác đứng ở ô bị nhắm → địch đó ăn đòn', () => {
    const s = dungBan({
      nguoi: h(-3, 0),
      dich: [{ id: 1, vi: h(2, 0), bao: chem(3) }, { id: 2, loai: 'cung', vi: h(1, 0) }],
    });
    const m = di(s, h(-3, 1));
    expect(dich(m, 2)).toBeUndefined();
    expect(m.soDichGiet).toBe(1);
  });
  it('đẩy địch vào ô đồng bọn đang nhắm → nó ăn đòn của đồng bọn', () => {
    const s = dungBan({
      nguoi: h(0, 0),
      dich: [{ id: 1, vi: h(3, 0), bao: chem(3) }, { id: 2, vi: h(1, 0) }],
    });
    const m = day(s, h(1, 0)); // lính 2 bị đẩy sang (2,0) — đúng ô lính 1 chém
    expect(dich(m, 2)).toBeUndefined();
    expect(m.soDichGiet).toBe(1);
  });
  it('đẩy địch đang nhắm mình → đòn dời theo nó, mình không mất máu', () => {
    const s = dungBan({ nguoi: h(0, 0), dich: [{ id: 1, vi: h(1, 0), mau: 2, bao: chem(3) }] });
    const m = day(s, h(1, 0)); // lính sang (2,0), chém (1,0) — trống
    expect(m.nguoiChoi.mau).toBe(3);
  });
  it('địch chết trước lượt của nó thì mất đòn', () => {
    const s = dungBan({ nguoi: h(0, 0), dich: [{ id: 1, vi: h(1, 0), bao: chem(3) }], vuc: [h(2, 0)] });
    expect(day(s, h(1, 0)).nguoiChoi.mau).toBe(3);
  });
});

describe('3.4 Thứ tự ra đòn theo id tăng dần', () => {
  // Lính A chém ô của lính B; lính B chém người chơi. Người chơi đẩy lính C ở chỗ khác nên đứng yên.
  const dung = (idA: number, idB: number) =>
    dungBan({
      nguoi: h(0, 0),
      dich: [
        { id: idA, vi: h(2, 0), bao: chem(3) },
        { id: idB, vi: h(1, 0), bao: chem(3) },
        { id: 9, vi: h(0, -1), mau: 2 },
      ],
    });
  it('A trước B: A giết B trước, B mất đòn', () => {
    const m = day(dung(1, 2), h(0, -1));
    expect(m.nguoiChoi.mau).toBe(3);
    expect(dich(m, 2)).toBeUndefined();
  });
  it('B trước A: B đánh trúng người chơi, rồi A giết B', () => {
    const m = day(dung(2, 1), h(0, -1));
    expect(m.nguoiChoi.mau).toBe(2);
    expect(dich(m, 1)).toBeUndefined();
  });
});

describe('3.3 Cung thủ', () => {
  it('bắn trúng đơn vị đầu tiên trên đường', () => {
    const s = dungBan({
      nguoi: h(0, 1),
      dich: [{ id: 1, loai: 'cung', vi: h(0, -3), bao: ban4(1) }, { id: 2, vi: h(0, -1) }],
    });
    const m = di(s, h(0, 2));
    expect(dich(m, 2)).toBeUndefined();
    expect(m.nguoiChoi.mau).toBe(3);
  });
  it('người chơi bước vào đường bắn → trúng', () => {
    const s = dungBan({ nguoi: h(1, -1), dich: [{ id: 1, loai: 'cung', vi: h(0, -4), bao: ban4(1) }] });
    expect(di(s, h(0, -1)).nguoiChoi.mau).toBe(2);
  });
  it('rời đường bắn → trượt', () => {
    const s = dungBan({ nguoi: h(0, 0), dich: [{ id: 1, loai: 'cung', vi: h(0, -3), bao: ban4(1) }] });
    expect(di(s, h(1, 0)).nguoiChoi.mau).toBe(3);
  });
  it('ngoài tầm 4 → không trúng', () => {
    const s = dungBan({ nguoi: h(0, 0), dich: [{ id: 1, loai: 'cung', vi: h(0, -4), bao: ban4(1) }] });
    expect(di(s, h(0, 1)).nguoiChoi.mau).toBe(3); // (0,1) cách 5 ô
  });
  it('thẳng hàng, trong tầm, không bị chắn → đứng yên và báo bắn', () => {
    const s = dungBan({ nguoi: h(-1, 0), dich: [{ id: 1, loai: 'cung', vi: h(0, -3) }] });
    const m = di(s, h(0, 0));
    expect(dich(m, 1)).toMatchObject({ vi: h(0, -3), bao: ban4(1) });
  });
  it('bị đơn vị khác chắn → không báo bắn qua nó', () => {
    const s = dungBan({
      nguoi: h(-1, 0),
      dich: [{ id: 1, loai: 'cung', vi: h(0, -3) }, { id: 2, vi: h(0, -2), mau: 2 }],
    });
    const m = di(s, h(0, 0));
    const c = dich(m, 1)!;
    // Hoặc đã dời sang chỗ bắn được, hoặc không báo bắn xuyên lính 2.
    if (c.bao) expect(khoa(c.vi)).not.toBe('0,-3');
  });
  it('không thẳng hàng → đi 1 bước, giữ cách người chơi ≥ 2', () => {
    for (const vi of [h(2, -4), h(-3, 1), h(1, 1), h(3, 0)]) {
      const s = dungBan({ nguoi: h(-1, -1), dich: [{ id: 1, loai: 'cung', vi }] });
      const m = di(s, h(0, -1));
      const c = dich(m, 1)!;
      expect(khoangCach(c.vi, vi)).toBeLessThanOrEqual(1);
      expect(khoangCach(c.vi, m.nguoiChoi.vi)).toBeGreaterThanOrEqual(2);
    }
  });
});

describe('3.3 Lính kiếm', () => {
  it('không kề → tiến 1 ô lại gần; kề rồi thì báo chém ô người chơi', () => {
    const s = dungBan({ nguoi: h(-1, 0), dich: [{ id: 1, vi: h(2, 0) }] });
    const m = di(s, h(0, 0));
    expect(dich(m, 1)).toMatchObject({ vi: h(1, 0), bao: chem(3) });
  });
  it('đang kề → đứng yên, báo chém', () => {
    const s = dungBan({ nguoi: h(0, 1), dich: [{ id: 1, vi: h(1, 0), mau: 2 }] });
    const m = di(s, h(0, 0));
    expect(dich(m, 1)).toMatchObject({ vi: h(1, 0), bao: chem(3) });
  });
  it('xa → chỉ tiến 1 ô, chưa báo đòn', () => {
    const s = dungBan({ nguoi: h(-4, 0), dich: [{ id: 1, vi: h(4, 0) }] });
    const m = di(s, h(-4, 1));
    const k = dich(m, 1)!;
    expect(khoangCach(k.vi, h(4, 0))).toBe(1);
    expect(khoangCach(k.vi, m.nguoiChoi.vi)).toBeLessThan(khoangCach(h(4, 0), m.nguoiChoi.vi));
    expect(k.bao).toBeNull();
  });
  it('không bước vào vực, đi vòng', () => {
    // Vực chắn ngay giữa lính và người chơi.
    const s = dungBan({ nguoi: h(-2, 0), vuc: [h(0, 0), h(0, -1), h(1, -1)], dich: [{ id: 1, vi: h(1, 0) }] });
    const m = di(s, h(-2, 1));
    const k = dich(m, 1)!;
    expect(s.o[khoa(k.vi)]).toBe('dat');
    expect(khoa(k.vi)).not.toBe('1,0');
  });
});

describe('3.2 Máu và thua', () => {
  it('máu về 0 → thua, không làm gì được nữa', () => {
    const s = dungBan({
      nguoi: h(0, 0),
      mau: 1,
      dich: [{ id: 1, vi: h(1, 0), bao: chem(3) }, { id: 2, vi: h(-1, 0), mau: 2 }],
    });
    const m = day(s, h(-1, 0));
    expect(m.nguoiChoi.mau).toBe(0);
    expect(m.ketQua).toBe('thua');
    expect(kiemHanhDong(m, { kieu: 'di', toi: h(0, 1) }).hopLe).toBe(false);
  });
});

describe('3.5 Cầu thang', () => {
  it('còn địch → sang tầng mới và hồi 1 máu (không quá tối đa)', () => {
    const s = dungBan({ nguoi: h(0, -3), mau: 2, cauThang: h(0, -4), dich: [{ id: 1, vi: h(3, 0) }] });
    const m = di(s, h(0, -4));
    const t2 = taoTang(1, 2);
    expect(m.tang).toBe(2);
    expect(m.o).toEqual(t2.o);
    expect(m.dich).toEqual(t2.dich);
    expect(m.nguoiChoi).toMatchObject({ vi: t2.batDau, mau: 3 });
    expect(m.luot).toBe(0);
    expect(di({ ...s, nguoiChoi: { ...s.nguoiChoi, mau: 3 } }, h(0, -4)).nguoiChoi.mau).toBe(3);
  });
  it('giết hết địch → không hồi máu, được chọn 1 trong 3 nâng cấp', () => {
    const s = dungBan({ nguoi: h(0, -3), mau: 2, cauThang: h(0, -4) });
    const m = di(s, h(0, -4));
    expect(m.nguoiChoi.mau).toBe(2);
    expect(m.choChon).toHaveLength(3);
  });
  it('qua tầng 8 → thắng', () => {
    const s = dungBan({ nguoi: h(0, -3), cauThang: h(0, -4), tang: 8 });
    const m = di(s, h(0, -4));
    expect(m.ketQua).toBe('thang');
    expect(tinhDiem(m)).toBe(80);
  });
  it('điểm = tầng đã qua × 10 + địch giết', () => {
    expect(tinhDiem({ ...dungBan({ nguoi: h(0, 0), tang: 4 }), soDichGiet: 7 })).toBe(37);
  });
});

/** Tìm đường (BFS) qua ô không vực, không địch. */
function duongNganNhat(s: TrangThai, dich: Hex): Hex[] {
  const truoc = new Map<string, Hex | null>([[khoa(s.nguoiChoi.vi), null]]);
  const hang: Hex[] = [s.nguoiChoi.vi];
  while (hang.length) {
    const x = hang.shift()!;
    if (khoa(x) === khoa(dich)) break;
    for (const n of langGieng(x)) {
      const l = s.o[khoa(n)];
      if (!l || l === 'vuc' || truoc.has(khoa(n))) continue;
      truoc.set(khoa(n), x);
      hang.push(n);
    }
  }
  const duong: Hex[] = [];
  for (let x: Hex | null | undefined = dich; x && truoc.get(khoa(x)) !== null; x = truoc.get(khoa(x))) duong.unshift(x);
  return duong;
}

describe('ván thật', () => {
  it('không địch: đi đường ngắn nhất tới cầu thang là qua tầng 2', () => {
    for (const seed of [77, 2026, 31337]) {
      let s: TrangThai = { ...taoVanMoi(seed), dich: [] };
      for (const buoc of duongNganNhat(s, taoTang(seed, 1).cauThang)) s = di(s, buoc);
      expect(s.tang).toBe(2);
      expect(s.nguoiChoi.vi).toEqual(taoTang(seed, 2).batDau);
    }
  });

  it('300 ván đi bừa: không hai đơn vị chung ô, địch không đứng trên vực, tất định', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const chay = () => {
        let s = taoVanMoi(seed);
        const vet: string[] = [];
        for (let i = 0; i < 40 && s.ketQua === 'dangChoi'; i++) {
          const ke = langGieng(s.nguoiChoi.vi);
          const cach = [
            ...ke.filter((x) => kiemHanhDong(s, { kieu: 'day', muc: x }).hopLe).map((x) => ({ kieu: 'day' as const, muc: x })),
            ...ke.filter((x) => kiemHanhDong(s, { kieu: 'di', toi: x }).hopLe).map((x) => ({ kieu: 'di' as const, toi: x })),
          ];
          if (!cach.length) break;
          s = apDung(s, cach[(seed * 7 + i * 3) % cach.length]);
          const cho = [s.nguoiChoi.vi, ...s.dich.map((d) => d.vi)].map(khoa);
          expect(new Set(cho).size).toBe(cho.length);
          for (const d of s.dich) expect(s.o[khoa(d.vi)]).not.toBe('vuc');
          expect(s.nguoiChoi.mau).toBeLessThanOrEqual(s.nguoiChoi.mauToiDa);
          vet.push(JSON.stringify(s));
        }
        return vet;
      };
      expect(chay()).toEqual(chay());
    }
  });
});
