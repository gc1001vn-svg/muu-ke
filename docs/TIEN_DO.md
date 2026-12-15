# Tiến độ — Mưu Kế

Kế hoạch đầy đủ: `docs/GAME_SPEC.md` mục 6.

| Mốc | Nội dung | Trạng thái |
|---|---|---|
| M0 | Khung dự án, PWA, đưa lên GitHub Pages | ✅ Lên mạng 15/12/2026 — chờ anh thử trên iPhone |
| M1 | Bàn cờ lục giác, di chuyển, tự lưu | ✅ Xong 15/12/2026 — chờ anh thử trên iPhone |
| M2 | Lính kiếm, cung thủ, báo đòn, đẩy, máu, thua | ⏳ |
| M3 | Sinh tầng theo seed, 8 tầng, điểm, kỷ lục | ⏳ |
| M4 | Ném giáo, lính bom, lính khiên, nâng cấp, hoàn tác | ⏳ |
| M5 | Hướng dẫn, thử thách hằng ngày, cài đặt, chỉnh độ khó | ⏳ |

## M0 — đã có
- Vite 8 + TypeScript 7 + vite-plugin-pwa 2 + Vitest 5.
- Màn hình chính có tên game (nền tối, nút ở 1/3 dưới).
- PWA: lưu toàn bộ file (16 file, ~65 KB), manifest dọc, standalone, biểu tượng 180/192/512.
- Đã thử bằng Chromium giả lập iPhone 13: tải trang → ngắt mạng → tải lại → vẫn hiện "Mưu Kế".
- GitHub Actions `.github/workflows/deploy.yml`: đẩy lên `main` → `npm run check` → GitHub Pages.

## Đưa lên mạng
- Link: https://gc1001vn-svg.github.io/muu-ke/ — repo **public** (GitHub Free chỉ cho Pages ở repo public).
- Pages bật kiểu Source = GitHub Actions (anh bật 15/12). Máy ảo không đổi được cài đặt repo (proxy chặn).
- Đã thử trang thật bằng Chromium giả lập iPhone 13: HTTP 200, manifest, biểu tượng, ngắt mạng tải lại vẫn chạy.

## M1 — đã có
- `src/logic/`: `hex.ts` (toạ độ, láng giềng, đường thẳng, đổi pixel), `rng.ts` (seed), `state.ts`, `levelgen.ts`
  (3–6 vực, cầu thang xa ≥ 6 ô, luôn có đường, không vực sát chỗ đứng đầu), `rules.ts` (đi, qua tầng, thắng ở tầng 8).
- `src/save.ts`: một khoá `muu-ke`, JSON, `phienBan: 1`; tự lưu sau mỗi hành động; hỏng/khác phiên bản → dữ liệu trống.
- `src/ui/`: vẽ canvas chỉ khi trạng thái đổi; chạm 2 lần để đi (bật sẵn, cài đặt bật/tắt làm ở M5); ⏸ về màn chính.
- Màn chính: Chơi tiếp (nếu có ván dở) · Ván mới. Hết ván: điểm tạm = tầng × 10, kỷ lục.
- 37 test. Đo cỡ ô: màn 375×667 (iPhone SE 2/3) ô cao 44,7px; iPhone 13 ô cao 46,5px (yêu cầu ≥ 44).
- Đã sinh tầng theo seed sớm (vốn của M3) vì cần bàn để đi; M3 thêm địch, nâng cấp, điểm đủ.

## Kiểm tra M1 trên iPhone (anh làm)
1. Mở app Mưu Kế (hoặc https://gc1001vn-svg.github.io/muu-ke/). Bản mới tự tải khi có mạng: mở app, đợi vài giây, tắt hẳn app rồi mở lại.
2. Bấm **Ván mới** → thấy bàn lục giác, chấm trắng viền vàng là mình, ô vàng có vạch là cầu thang, ô đen có vòng là vực.
3. Chạm ô sáng cạnh mình → ô viền vàng, dưới hiện "Chạm lần nữa để đi" → chạm lại ô đó → đi.
4. Tắt hẳn app (vuốt lên đóng), mở lại → có nút **Chơi tiếp · Tầng x/8** → bấm → đứng đúng chỗ cũ.
5. Đi tới cầu thang → lên "Tầng 2/8" với bàn mới.

## Kiểm tra M0 trên iPhone (anh làm)
1. Mở Safari, vào https://gc1001vn-svg.github.io/muu-ke/
2. Bấm nút Chia sẻ (ô vuông có mũi tên lên) → **Thêm vào MH chính** → **Thêm**.
3. Mở app "Mưu Kế" từ màn hình chính một lần (để nó lưu file), đóng app.
4. Bật **chế độ máy bay** → mở lại app → phải thấy chữ "Mưu Kế" vàng trên nền tối.

## Ghi chú
- Ghi chép kỹ thuật cần nhớ giữa các phiên để ở đây, ngắn.
- Actions báo Node.js 20 cũ ở `deploy-pages@v4` — chỉ là cảnh báo; nâng bản action khi có bản mới.
