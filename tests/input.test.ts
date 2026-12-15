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
