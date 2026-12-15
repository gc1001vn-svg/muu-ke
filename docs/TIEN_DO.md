# Tiến độ — Mưu Kế

Kế hoạch đầy đủ: `docs/GAME_SPEC.md` mục 6.

| Mốc | Nội dung | Trạng thái |
|---|---|---|
| M0 | Khung dự án, PWA, đưa lên GitHub Pages | ✅ Lên mạng 15/12/2026 — chờ anh thử trên iPhone |
| M1 | Bàn cờ lục giác, di chuyển, tự lưu | ✅ Xong 15/12/2026 — chờ anh thử trên iPhone |
| M2 | Lính kiếm, cung thủ, báo đòn, đẩy, máu, thua | ✅ Xong 15/12/2026 — chờ anh thử trên iPhone |
| M3 | Sinh tầng theo seed, 8 tầng, điểm, kỷ lục | ✅ Làm dần trong M1, M2, M4 (nút Chơi lại ở M4) |
| M4 | Ném giáo, lính bom, lính khiên, nâng cấp, hoàn tác | ✅ Xong 15/12/2026 — chờ anh thử trên iPhone |
| M5 | Hướng dẫn, thử thách hằng ngày, cài đặt, chỉnh độ khó | ✅ Xong 15/12/2026 trừ chỉnh độ khó (chờ anh chơi thử) |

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

## M2 — đã có
- `src/logic/enemies.ts`: lính kiếm (kề thì báo chém, không thì tiến 1 ô theo đường ngắn nhất, đi vòng vực),
  cung thủ (thẳng hàng, tầm ≤ 4, không bị chắn thì báo bắn; không thì đi 1 bước về chỗ bắn được, giữ cách ≥ 2).
- `src/logic/rules.ts`: đẩy (lùi 1 ô; vực → chết; mép/đơn vị khác → mất 1 máu cả hai, không ai đi), lượt địch đúng
  mục 3.4 (đòn đã báo ra theo id tăng dần → bom (M4) → địch đi rồi báo đòn mới), máu, thua, điểm.
  `buocNguoiChoi` = chỉ bước 1 (dùng cho test và báo trước).
- Số địch theo tầng 2,2,3,3,4,4,5,5 (mục 3.5) làm luôn; M2 chỉ có kiếm + cung. Địch đứng cách chỗ bắt đầu ≥ 3 ô.
- Cầu thang: còn địch → hồi 1 máu. Giết hết → (M4: chọn nâng cấp; hiện chưa được gì).
- Giao diện: ô đỏ + ✕ ở ô ăn đòn + mũi tên; địch kề bên viền trắng = đẩy được; chạm địch = đẩy.
  Chạm lần 1 báo trước kết quả bằng cách chạy thử cả lượt (vd "Đẩy địch rơi vực · ⚠ mất 1 máu · giết 1").
- Màn thua/thắng: tầng, số địch giết, điểm, kỷ lục. Dữ liệu lưu lên phiên bản 2 (ván dở của M1 bị bỏ).
- 72 test.

### Quyết định thiết kế (M2)
- **Đòn đi theo địch**: đòn đã báo lưu *hướng*, không lưu ô cố định. Đẩy lính kiếm đang nhắm mình ra xa thì ô đỏ
  dời theo nó → mình không mất máu. Vẫn đúng câu "đòn đánh vào ô, không đánh vào người": ai đứng ở ô đỏ lúc ra đòn
  thì ăn đòn. Lý do: nếu ô cố định thì đẩy không bao giờ cứu được mình, mất nửa cái hay của đẩy (giống *Into the Breach*).
- Cung thủ bắn bay qua vực (vực không chắn tên), chỉ đơn vị chắn.
- Đi vào cầu thang là qua tầng ngay, địch không kịp ra đòn lượt đó.

## M4 — đã có
- Ném giáo (nút **Giáo** → chạm địch có vòng vàng): thẳng hàng, tầm 3 (+1 nếu có Giáo xa), không bị chắn,
  1 sát thương; giáo rơi tại ô đó, đi vào để nhặt. Sang tầng mới giáo tự về tay.
- Lính bom (tím, từ tầng 3): giữ cách 2–3 ô, ném bom vào ô người chơi, nghỉ 2 lượt rồi ném tiếp.
  Lính khiên (xanh, từ tầng 5): 2 máu, như lính kiếm, không đẩy được (đẩy địch khác va vào nó thì nó vẫn mất máu).
- 6 nâng cấp (`src/logic/upgrades.ts`): qua tầng đã giết hết địch → chọn 1 trong 3 (ngẫu nhiên theo seed).
  Chọn nâng cấp không tốn lượt. Giáp: viền người chơi xanh + ⛨ trên thanh máu.
- Hoàn tác (`src/logic/undo.ts`): 1 lần mỗi tầng, lưu cả `truoc` vào bộ nhớ (dữ liệu lưu phiên bản 3).
  Không hoàn tác qua tầng, không hoàn tác việc chọn nâng cấp; hoàn tác được nước làm mình thua (màn Thua có nút).
- Màn kết thúc: **Chơi lại** · Về màn hình chính (· Hoàn tác nếu còn).
- 104 test, gồm `tests/van-tron.test.ts`: người chơi máy (`tests/bot.ts`, nhìn trước 1 lượt) chơi trọn 40 ván,
  kiểm bất biến + tất định. Hiện nó thắng 26/40 — dùng để chỉnh độ khó ở M5.

### Quyết định thiết kế (M4) — anh đã đồng ý cả 3 điều ngày 15/12/2026, giữ nguyên, không sửa về như GAME_SPEC
- **Bom đếm ngược 2 lượt** (GAME_SPEC ghi "nổ ở lượt địch kế tiếp"). Lý do: bom rơi đúng ô mình, bán kính 1,
  mỗi lượt chỉ đi 1 ô → nổ sau 1 lượt thì không bao giờ né được. Đo bằng người chơi máy: nổ sau 1 lượt thắng
  3/40 ván, sau 2 lượt thắng 26/40. Muốn trả lại: đổi `BOM_HEN` trong `src/logic/enemies.ts` về 1.
- **Đứng chờ** (luật mới): chỉ khi không còn nước nào (bị vây kín bởi vực/mép/lính khiên, không có giáo), chạm
  vào mình để đứng chờ 1 lượt — tránh kẹt cả ván.
- Lướt: ô giữa phải trống (không vực, không địch); đi ngang qua ô có giáo thì nhặt luôn.
- Đẩy mạnh: đẩy từng ô một; ô thứ 2 bị chặn thì địch lùi 1 rồi va.

## M5 — đã có
- **Cách chơi**: 3 trang có hình (Đi · Né và đẩy · Ném giáo), trang cuối có nút **Chơi tầng tập**.
- **Tầng tập** (`src/logic/modes.ts`): bàn cố định, 1 lính kiếm sát vực + 1 cung thủ; gợi ý từng bước dưới bàn.
  Tới cầu thang là xong, không tính kỷ lục.
- **Thử thách hôm nay**: seed = ngày (YYYYMMDD), ai chơi cùng ngày cũng cùng bàn. Kỷ lục riêng của ngày, sang ngày
  mới thì tính lại. "Chơi tiếp" ghi rõ đang chơi ván thường hay thử thách.
- **Cài đặt**: bật/tắt chạm 2 lần · Xoá dữ liệu (hỏi lại trước khi xoá).
- 110 test. Thử trong trình duyệt máy ảo: màn chính, 3 trang hướng dẫn, tầng tập, thử thách, cài đặt, xoá dữ liệu
  đều chạy, không lỗi.
- **Chưa làm: chỉnh độ khó.** Người chơi máy thắng 26/40 nhưng nó chơi khác người. Cần anh chơi vài ván rồi
  báo "dễ quá / khó quá / tầng nào khó" thì mới chỉnh (số địch mỗi tầng, máu, tầm cung, thời gian bom).
- Số đo gốc để so khi chỉnh (người chơi máy, 200 ván, seed 1–200, ngày 15/12/2026): thắng 140/200 (70%),
  còn trung bình 2,84 máu khi thắng. Thua nhiều nhất ở tầng 8 (19 ván) và tầng 5 (14 ván — tầng có lính khiên).

## Kiểm tra M5 trên iPhone (anh làm)
1. Mở app, đợi vài giây, tắt hẳn rồi mở lại (dưới màn chính ghi "0.5.0 (M5)").
2. **Cách chơi** → lật 3 trang → **Chơi tầng tập** → làm theo gợi ý → tới cầu thang thấy "Xong bài tập!".
3. **Thử thách hôm nay** → chơi vài nước → ⏸ → màn chính có "Chơi tiếp · Thử thách dd/mm".
4. **Cài đặt** → tắt "Chạm 2 lần" → vào ván, chạm 1 lần là đi luôn.
5. Chơi vài ván thường, nhắn lại thấy dễ hay khó.

## Kiểm tra M4 trên iPhone (anh làm)
1. Mở app, đợi vài giây, tắt hẳn rồi mở lại (dưới màn chính ghi "0.4.0 (M4)").
2. **Ván mới** → bấm **Giáo** → địch thẳng hàng trong 3 ô có vòng vàng → chạm 2 lần để ném. Nút đổi thành
   "Nhặt giáo"; đi vào ô có cây giáo để nhặt lại.
3. Đi một nước dở → bấm **Hoàn tác** → quay lại như cũ; nút thành "Hoàn tác (đã dùng)".
4. Giết hết địch rồi xuống cầu thang → hiện 3 nâng cấp → chạm 2 lần để chọn.
5. Từ tầng 3: lính bom tím ném quả bom có số 2 → vùng đỏ quanh nó; đi 2 bước ra khỏi vùng đỏ là né được.

## Kiểm tra M2 trên iPhone (anh làm)
1. Mở app, đợi vài giây, tắt hẳn rồi mở lại để lấy bản mới (dưới màn chính ghi "0.2.0 (M2)").
2. **Ván mới** → thấy chấm đỏ có kiếm (lính kiếm) và chấm cam có cung (cung thủ).
3. Đi gần lính kiếm → nó tiến lại, kề mình thì ô mình đứng tô đỏ + ✕.
4. Chạm lính kiếm (viền trắng) → dòng dưới báo trước kết quả → chạm lần nữa để đẩy.
5. Thử đẩy địch xuống vực (ô đen) → nó biến mất.
6. Đứng yên trong ô ✕ (đẩy địch khác) → mất 1 trái tim. Hết tim → màn Thua có điểm.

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
