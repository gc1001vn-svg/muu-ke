# GAME_SPEC — "MƯU KẾ" (tên tạm)

Game chiến thuật theo lượt, chơi offline trên iPhone khi đi tàu xe, máy bay.
Tài liệu này là đầu vào cho Claude Code. Làm lần lượt từng mốc (M0 → M5); mỗi mốc là một phiên làm việc.

---

## 1. Ý tưởng trong 3 câu

- Một bàn cờ lục giác nhỏ vừa một màn hình dọc. Người chơi điều khiển 1 chiến binh; kẻ địch **báo trước** đòn sẽ đánh (ô đỏ) — kiểu *Into the Breach*.
- Mỗi lượt chỉ làm 1 việc: **đi**, **đẩy** địch, hoặc **ném giáo** — kiểu *Hoplite*. Đẩy địch vào vực, vào nhau, hoặc vào đòn của đồng bọn là cách giết chính.
- Không có yếu tố may rủi trong trận: mọi thứ thấy trước được, như giải câu đố. Ngẫu nhiên chỉ nằm ở cách sinh bàn (theo seed).

## 2. Yêu cầu bắt buộc vì chơi khi di chuyển

| Yêu cầu | Cách đáp ứng |
|---|---|
| Không có mạng (máy bay, hầm) | PWA, service worker lưu toàn bộ file; không gọi mạng nào khi chơi |
| Bị gián đoạn bất cứ lúc nào | Theo lượt, không đồng hồ đếm giờ. **Tự lưu sau mỗi hành động**; mở lại là đúng chỗ cũ |
| Cầm một tay, đứng trên tàu | Màn hình dọc; mọi nút nằm ở 1/3 dưới màn hình; ô bấm tối thiểu 44×44 pt |
| Xe rung, bấm nhầm | Chế độ "Chạm 2 lần để xác nhận" (bật sẵn); nút **Hoàn tác** 1 lần mỗi tầng |
| Phiên chơi ngắn | 1 tầng ≈ 1–3 phút; 1 ván 8 tầng ≈ 15–25 phút (mục tiêu, chỉnh sau khi chơi thử) |
| Tiết kiệm pin | Chỉ vẽ lại khi trạng thái đổi (không chạy vòng lặp 60 khung/giây); nền tối |
| Không cần âm thanh | Không có âm thanh ở bản đầu |
| Đọc dưới nắng | Tương phản cao, ô nguy hiểm dùng cả màu lẫn ký hiệu |

## 3. Luật chơi

### 3.1 Bàn cờ
- Lưới lục giác bán kính 4 (61 ô). Toạ độ trục (axial q, r).
- Loại ô: `đất` (đi được), `vực` (rơi vào là chết, cả người lẫn địch), `cầu thang` (1 ô).
- Mỗi tầng có 3–6 ô vực.

### 3.2 Người chơi
- Máu khởi đầu 3, tối đa 5. Về 0 là thua ván.
- Mỗi lượt chọn **đúng 1** hành động:
  1. **Đi**: sang 1 ô kề trống, không phải vực.
  2. **Đẩy**: chạm vào địch kề bên → địch lùi 1 ô theo hướng từ người chơi ra.
     - Ô đích là vực → địch chết.
     - Ô đích là mép bàn hoặc có đơn vị khác → địch mất 1 máu, đơn vị kia (nếu có) cũng mất 1 máu, không ai di chuyển.
  3. **Ném giáo** (khi đang cầm giáo): chọn địch trên 1 trong 6 đường thẳng, tầm ≤ 3, không bị chắn → 1 sát thương. Giáo rơi tại ô đó; phải đi vào ô đó để nhặt lại.
- **Hoàn tác**: 1 lần mỗi tầng, quay lại trước hành động vừa làm.

### 3.3 Kẻ địch (4 loại)
| Tên | Máu | Hành vi |
|---|---|---|
| Lính kiếm | 1 | Kề người chơi → báo đánh ô người chơi đang đứng. Không kề → tiến 1 ô lại gần |
| Cung thủ | 1 | Thẳng hàng với người chơi, tầm ≤ 4, không bị chắn → báo bắn theo đường đó (trúng **đơn vị đầu tiên** trên đường). Không thì đi tìm vị trí thẳng hàng, giữ khoảng cách ≥ 2 |
| Lính bom | 1 | Ném bom vào ô người chơi (tầm ≤ 3). Bom nổ ở lượt địch **kế tiếp**, bán kính 1, 1 sát thương cho **mọi** đơn vị. Hồi chiêu 2 lượt |
| Lính khiên | 2 | Như lính kiếm, nhưng **không đẩy được** |

### 3.4 Thứ tự một lượt (quan trọng — phải đúng tuyệt đối)
1. Người chơi làm 1 hành động.
2. Các đòn địch **đã báo trước** được thực hiện, theo thứ tự mã địch tăng dần. Đòn đánh vào **ô**, không đánh vào người: người chơi đã né thì đánh trượt; địch khác đứng đó thì địch đó ăn đòn.
3. Bom đến hạn phát nổ.
4. Địch còn sống di chuyển rồi **báo đòn mới** (hiện ô đỏ + mũi tên).
5. Lưu game.

Không có số ngẫu nhiên nào ở bước 1–5.

### 3.5 Tầng và ván
- Đi vào cầu thang = qua tầng.
  - Nếu đã giết hết địch: chọn 1 trong 3 nâng cấp ngẫu nhiên.
  - Nếu chưa: chỉ được hồi 1 máu.
- Số địch: tầng 1–2: 2 con; cứ 2 tầng thêm 1 con; tối đa 6. Lính bom xuất hiện từ tầng 3, lính khiên từ tầng 5.
- Ván gồm 8 tầng. Qua tầng 8 = thắng.
- Điểm = số tầng qua × 10 + số địch giết.

### 3.6 Nâng cấp (6 loại, mỗi loại lấy tối đa 1 lần trừ loại có ghi)
1. +1 máu tối đa và hồi 1 máu (lấy nhiều lần, tới 5)
2. Hồi đầy máu (lấy nhiều lần)
3. Giáo tầm +1
4. Đẩy mạnh: đẩy 2 ô
5. Lướt: đi thẳng 2 ô, 1 lần mỗi tầng
6. Giáp: chặn sát thương đầu tiên mỗi tầng

### 3.7 Thử thách hằng ngày
- Seed = ngày hiện tại (YYYYMMDD). Mọi người chơi cùng một bàn trong ngày. Chỉ lưu điểm cao nhất trên máy.

## 4. Giao diện (tiếng Việt, màn hình dọc)

- **Màn hình chính**: Chơi tiếp (nếu có ván đang dở) · Ván mới · Thử thách hôm nay · Cách chơi · Cài đặt.
- **Màn hình trận**:
  - Trên: Tầng x/8 · Máu (trái tim) · nút ⏸.
  - Giữa: bàn cờ, chiếm hết chiều ngang.
  - Dưới (vùng ngón cái): nút **Giáo** · **Hoàn tác** · (Lướt nếu có).
  - Chạm ô → ô sáng viền + hiện trước kết quả (ví dụ: địch sẽ rơi vực); chạm lần nữa để xác nhận.
- **Ô báo đòn**: tô đỏ + ký hiệu ✕; mũi tên chỉ hướng bắn; bom có số lượt đếm ngược.
- **Cách chơi**: 3 màn hình ngắn có hình minh hoạ (đi · đẩy · ném giáo) + 1 tầng hướng dẫn cố định.
- **Cài đặt**: Chạm 2 lần để xác nhận (bật/tắt) · Xoá dữ liệu.
- Hết ván: điểm, tầng đạt được, kỷ lục, nút Chơi lại.

## 5. Kỹ thuật

- **Công nghệ**: TypeScript + Vite + Canvas 2D. Không dùng game engine.
- **PWA**: `vite-plugin-pwa` (precache toàn bộ), có `manifest` (tên, biểu tượng, `display: standalone`, `orientation: portrait`).
- **Lưu**: `localStorage`, một khoá, dạng JSON, có số phiên bản dữ liệu. (Ứng dụng thêm ra màn hình chính có bộ đếm ngày dùng riêng, WebKit cho biết dữ liệu của bên thứ nhất không bị xoá.)
- **Kiểm thử**: Vitest cho phần luật chơi.
- **Đưa lên mạng**: GitHub Pages qua GitHub Actions, tự chạy khi đẩy lên `main`.
- **Lệnh kiểm tra**: `npm run check` = kiểm kiểu TypeScript + chạy test + build.

### Cấu trúc thư mục
```
src/
  logic/      # thuần, không đụng DOM — dễ test
    hex.ts        toạ độ, láng giềng, đường thẳng
    rng.ts        sinh số ngẫu nhiên theo seed
    state.ts      kiểu dữ liệu trạng thái game
    rules.ts      áp hành động người chơi, chạy lượt địch
    enemies.ts    hành vi 4 loại địch
    levelgen.ts   sinh tầng theo seed (bảo đảm luôn có đường tới cầu thang)
    upgrades.ts
  ui/
    render.ts     vẽ canvas
    input.ts      chạm/chọn/xác nhận
    screens.ts    các màn hình menu
  save.ts
  main.ts
tests/            test cho logic/
docs/TIEN_DO.md   tiến độ dự án
```

### Nguyên tắc
- Toàn bộ luật nằm trong `src/logic`, là hàm thuần: `(trạng thái, hành động) → trạng thái mới`. Nhờ vậy hoàn tác chỉ là giữ trạng thái trước đó, và test dễ.
- Sinh tầng phải tất định: cùng seed → cùng bàn.

## 6. Các mốc thực hiện

Mỗi mốc: làm xong → `npm run check` xanh → gộp vào `main` → cập nhật `docs/TIEN_DO.md` → ghi rõ cách kiểm tra trên iPhone.

### M0 — Khung dự án và đưa lên mạng
- Tạo dự án Vite + TS, PWA, GitHub Actions đưa lên GitHub Pages, `CLAUDE.md`, `docs/TIEN_DO.md`.
- Màn hình chính trống có tên game.
- **Kiểm tra**: mở link trên iPhone bằng Safari → Chia sẻ → Thêm vào MH chính → bật chế độ máy bay → mở app vẫn chạy.

### M1 — Bàn cờ và di chuyển
- Vẽ lưới lục giác, ô vực, cầu thang, người chơi. Chạm 2 lần để đi. Tự lưu; tắt app mở lại đúng vị trí.
- Test: láng giềng hex, đường thẳng, lưu/đọc.

### M2 — Kẻ địch và lượt đánh
- Lính kiếm + cung thủ, báo đòn, thứ tự lượt mục 3.4, đẩy, máu, thua.
- Test: mỗi luật ở mục 3.2–3.4 có ít nhất 1 test (đặc biệt: đòn đánh vào ô, địch đánh trúng nhau, đẩy vào vực, đẩy va chạm).

### M3 — Tầng và ván
- Sinh tầng theo seed, 8 tầng, số địch theo mục 3.5, màn thắng/thua, điểm, kỷ lục.
- Test: cùng seed ra cùng bàn; luôn có đường tới cầu thang.

### M4 — Chiều sâu
- Ném giáo, lính bom, lính khiên, 6 nâng cấp, hoàn tác.

### M5 — Hoàn thiện
- Hướng dẫn chơi, thử thách hằng ngày, cài đặt, biểu tượng app, chỉnh độ khó sau khi chơi thử.

## 7. Không làm ở bản đầu
Âm thanh, nhạc · chơi mạng/bảng xếp hạng online · tài khoản · quảng cáo · đồ hoạ 3D · nhiều nhân vật · đồng bộ giữa các máy.

## 8. Ý tưởng để dành (sau khi bản đầu chơi ổn)
- Thêm nhân vật thứ hai với bộ chiêu khác.
- Đổi chủ đề (ví dụ: thuỷ chiến — tàu, đá ngầm thay cho vực) chỉ bằng đổi hình vẽ, luật giữ nguyên.
- Mã lưu xuất ra dạng chữ để chuyển sang máy khác.
