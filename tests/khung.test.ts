import { describe, expect, it } from 'vitest';
import { TEN_GAME } from '../src/thong-tin';

// Test giữ chỗ của M0; từ M1 thay bằng test luật chơi trong tests/.
describe('khung dự án', () => {
  it('có tên game', () => {
    expect(TEN_GAME).toBe('Mưu Kế');
  });
});
