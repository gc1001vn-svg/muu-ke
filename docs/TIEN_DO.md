# Tiến độ — Mưu Kế

Kế hoạch đầy đủ: `docs/GAME_SPEC.md` mục 6.

| Mốc | Nội dung | Trạng thái |
|---|---|---|
| M0 | Khung dự án, PWA, đưa lên GitHub Pages | ✅ Lên mạng 15/12/2026 — chờ anh thử trên iPhone |
| M1 | Bàn cờ lục giác, di chuyển, tự lưu | ⏳ Chưa làm |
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

## Kiểm tra M0 trên iPhone (anh làm)
1. Mở Safari, vào https://gc1001vn-svg.github.io/muu-ke/
2. Bấm nút Chia sẻ (ô vuông có mũi tên lên) → **Thêm vào MH chính** → **Thêm**.
3. Mở app "Mưu Kế" từ màn hình chính một lần (để nó lưu file), đóng app.
4. Bật **chế độ máy bay** → mở lại app → phải thấy chữ "Mưu Kế" vàng trên nền tối.

## Ghi chú
- Ghi chép kỹ thuật cần nhớ giữa các phiên để ở đây, ngắn.
- Actions báo Node.js 20 cũ ở `deploy-pages@v4` — chỉ là cảnh báo; nâng bản action khi có bản mới.
