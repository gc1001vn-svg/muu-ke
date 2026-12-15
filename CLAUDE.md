# CLAUDE.md — MƯU KẾ

Game chiến thuật theo lượt trên lưới lục giác, PWA chơi offline trên iPhone.

## Đầu phiên
1. `cat docs/TIEN_DO.md` — biết đang ở mốc nào.
2. `npm ci && npm run check` — chưa xanh thì sửa trước, chưa làm việc mới.
3. Luật game, giao diện, các mốc: `docs/GAME_SPEC.md` (đọc mục liên quan, đừng đọc lại cả file nếu không cần).

## Lệnh
- `npm run check` — kiểm kiểu TypeScript + chạy test + build. **Lệnh kiểm tra duy nhất.**
- `npm run dev` — chạy thử ở máy.
- `npm run icons` — tạo lại biểu tượng PNG từ `public/favicon.svg` (cần Playwright có sẵn ở máy).

## Luật code
- Toàn bộ luật chơi trong `src/logic/`, hàm thuần `(trạng thái, hành động) → trạng thái mới`, không đụng DOM.
- Không số ngẫu nhiên trong trận; ngẫu nhiên chỉ ở sinh tầng, theo seed (`src/logic/rng.ts`).
- Mỗi luật ở GAME_SPEC mục 3.2–3.4 phải có test trong `tests/`.
- Không vòng lặp vẽ 60 khung/giây: chỉ vẽ lại khi trạng thái đổi.
- Không gọi mạng khi chơi. Không âm thanh ở bản đầu.
- Đường dẫn trang là `/muu-ke/` (`base` trong `vite.config.ts`) — đổi tên repo thì đổi cả ở đó.

## Làm việc
- Mỗi mốc (M0→M5) một phiên. Xong mốc: `npm run check` xanh → gộp `main` → cập nhật `docs/TIEN_DO.md` + cách kiểm tra trên iPhone.
- Đẩy lên `main` là GitHub Actions tự build và đưa lên GitHub Pages.
- Commit mỗi việc một cái, message tiếng Việt không dấu. Không đưa mật khẩu, khoá API, dữ liệu cá nhân vào repo.
