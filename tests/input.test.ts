import { describe, expect, it } from 'vitest';
import { xuLyCham } from '../src/ui/input';
import { taoVanMoi } from '../src/logic/levelgen';
import { oDiDuoc } from '../src/logic/rules';
import { hex } from '../src/logic/hex';

describe('chạm 2 lần để xác nhận', () => {
  const s = taoVanMoi(5);
  const o = oDiDuoc(s)[0];

  it('lần 1 chỉ chọn, chưa đi', () => {
    expect(xuLyCham(s, null, o, true).loai).toBe('chon');
  });
  it('lần 2 vào đúng ô đã chọn thì đi', () => {
    expect(xuLyCham(s, o, o, true)).toEqual({ loai: 'lam', hanhDong: { kieu: 'di', toi: o } });
  });
  it('lần 2 vào ô khác thì chỉ đổi lựa chọn', () => {
    const khac = oDiDuoc(s)[1];
    const pu = xuLyCham(s, o, khac, true);
    expect(pu.loai).toBe('chon');
  });
  it('chạm ô không đi được → bỏ chọn và báo lý do', () => {
    const pu = xuLyCham(s, o, hex(s.nguoiChoi.vi.q, s.nguoiChoi.vi.r), true);
    expect(pu.loai).toBe('bo');
  });
  it('tắt chạm 2 lần → đi ngay', () => {
    expect(xuLyCham(s, null, o, false).loai).toBe('lam');
  });
  it('chạm ngoài bàn → bỏ qua', () => {
    expect(xuLyCham(s, o, null, true).loai).toBe('bo');
  });
});

import { duBao, hanhDongTai } from '../src/ui/input';
import { chem, dungBan, h } from './tro-giup';

describe('báo trước kết quả', () => {
  it('chạm địch kề bên = đẩy, chạm ô trống = đi', () => {
    const s = dungBan({ nguoi: h(0, 0), dich: [{ id: 1, vi: h(1, 0) }] });
    expect(hanhDongTai(s, h(1, 0))).toEqual({ kieu: 'day', muc: h(1, 0) });
    expect(hanhDongTai(s, h(0, 1))).toEqual({ kieu: 'di', toi: h(0, 1) });
  });
  it('đẩy xuống vực thì báo rơi vực và giết', () => {
    const s = dungBan({ nguoi: h(0, 0), vuc: [h(2, 0)], dich: [{ id: 1, vi: h(1, 0) }] });
    const t = duBao(s, { kieu: 'day', muc: h(1, 0) });
    expect(t).toContain('rơi vực');
    expect(t).toContain('giết 1');
  });
  it('đứng yên trong ô bị chém thì cảnh báo mất máu', () => {
    const s = dungBan({
      nguoi: h(0, 0),
      dich: [{ id: 1, vi: h(1, 0), bao: chem(3) }, { id: 2, vi: h(-1, 0), mau: 2 }],
    });
    expect(duBao(s, { kieu: 'day', muc: h(-1, 0) })).toContain('mất 1 máu');
    expect(duBao(s, { kieu: 'di', toi: h(0, 1) })).not.toContain('mất');
  });
  it('máu 1 mà ăn đòn thì báo THUA', () => {
    const s = dungBan({
      nguoi: h(0, 0),
      mau: 1,
      dich: [{ id: 1, vi: h(1, 0), bao: chem(3) }, { id: 2, vi: h(-1, 0), mau: 2 }],
    });
    expect(duBao(s, { kieu: 'day', muc: h(-1, 0) })).toContain('THUA');
  });
});
