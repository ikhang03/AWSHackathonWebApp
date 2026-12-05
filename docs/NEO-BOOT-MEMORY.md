# NEO — Bộ nhớ mỏ neo của dự án

> File này là điểm truy ngược: khi lạc hướng, đọc lại đây. Không phải tài liệu chính thức của đề, chỉ là bản gom tất cả yêu cầu quan trọng.

Nguồn: `docs/requirements.md`, `docs/TECH_STACK.md`, `docs/BRAND.md`, đề thi take-ownership-challenge.

## Ý tưởng chính

Web shop bán laptop / điện thoại / tablet cũ đã kiểm định. Hai phần: **store** cho khách, **admin** cho chủ shop. Chạy trên máy chủ shop, không cần mạng (trừ fonts Google). Không đăng nhập, không thanh toán online.

## Công nghệ (BẮT BUỘC)

| Phần | Dùng |
|---|---|
| Frontend | Node 22.12+, TypeScript, React, Vite — trong `frontend/` |
| Backend | Python 3.12 (uv), FastAPI — trong `backend/` |
| DB | SQLite, SQLAlchemy Core, không raw SQL |
| Root | `package.json` với npm workspace; `pyproject.toml` + `uv.lock` ở root |

Lệnh phải có ở root: `npm install` (postinstall chạy `uv sync`), `npm run dev` (chạy cả 2), `npm run seed` (reset DB về mẫu, xóa hết orders), `npm test` (chạy mọi test).

## Bản ghi

- **Product**: name, category (Laptop/Phone/Tablet/Accessory), grade, battery %, price, stock, description, photo. Category, grade, status có thể tiếng Anh hoặc Việt; tên + mô tả sản phẩm giữ tiếng Việt.
- **Order**: code, khách (tên/SĐT/email/địa chỉ), lines (product, qty, đơn giá), shipping, total, status (New/Shipping/Completed/Cancelled), ngày tạo. Mới = New.

## Luật kinh doanh (test chấm cái này)

- **Grade**: A (Like new), B (Light wear), C (Visible wear), Parts (For parts) — mỗi grade một màu badge riêng.
- **Battery**: số nguyên 0–100, bắt buộc với Laptop/Phone/Tablet; Accessory không có.
- **Tiền**: VND, định dạng `190.000 ₫`. Shipping: subtotal >= `500.000 ₫` → miễn, không thì `30.000 ₫`. Total = subtotal + shipping.
- **Stock**: sold-out hoặc quá stock → không mua được. Đặt đơn thì trừ stock. Đơn Cancelled (bonus) → trả stock.

## Store (phần khách)

- **Home**: grid sản phẩm, hiện ảnh, tên, giá, badge grade, battery dạng SỐ (không chỉ thanh). Search theo tên (không phân biệt hoa/thường), filter theo category + grade. Sold-out hiện "Sold out".
- **Product page**: ảnh, mô tả, giá, grade kèm ý nghĩa, thanh battery, stock, chọn số lượng, thêm giỏ.
- **Cart**: số món (đếm từng unit) luôn hiện ở header. Sửa số lượng, xóa dòng, thấy subtotal/shipping/total.
- **Checkout**: nhập tên, SĐT, email, địa chỉ — cả 4 bắt buộc, thiếu là lỗi và không tạo đơn. Xong hiện trang xác nhận với mã đơn + tổng.

## Admin (phần chủ shop)

- **Products**: bảng có grade + battery; thêm và sửa sản phẩm (mới có thể không có ảnh, hoặc dùng ảnh có sẵn trong `seed/images/`).
- **Orders**: bảng, mới nhất trước: mã đơn, khách, tổng, trạng thái.

## Seed

10 thiết bị trong `seed/seed-products.json`, ảnh ở `seed/images/` (field `image` là path tương đối từ `seed/`). Giữ nguyên id, name, category, grade, battery, price, stock. Credit ảnh ở `seed/images/CREDITS.md`. Chưa có order nào. DB mới tự nạp seed.

## Test

1. Vitest (frontend unit).
2. pytest (backend), PHẢI có test shipping + test stock.
3. Playwright (`@playwright/test`) trong `e2e/`: một test đặt hàng end-to-end, tự start app, chạy Chrome thật (`channel: 'chrome'`), không cần `npx playwright install`.

Test dùng DB riêng, không đụng dữ liệu thật.

## Tiêu chí thành công (8 điểm chấm)

1. `npm install` + `npm run dev` chạy; home hiện đủ 10 thiết bị đúng ảnh/giá/grade/battery.
2. Search + filter đúng kết quả.
3. Mua hết chiều: thêm giỏ → sửa số lượng → đặt → thấy mã đơn. Stock giảm, đơn hiện trong admin.
4. Shipping/total đúng luật. Sold-out và quá stock không mua được.
5. Admin thêm/sửa sản phẩm (kể cả grade, battery); store thấy ngay.
6. Mọi thay đổi sống qua restart. `npm run seed` phục hồi mẫu.
7. `npm test` pass (có test shipping + stock). Console browser không lỗi.
8. Giao diện theo `docs/BRAND.md`.

## Bonus (làm đúng mới có điểm)

- Sắp xếp theo giá hoặc battery.
- Cart sống qua refresh.
- Validate SĐT (đúng 10 chữ số, bắt đầu `0`, vd `0901234567`) + email (`name@domain.com`); sai là lỗi, từ chối đơn.
- Xóa sản phẩm trong admin (hỏi xác nhận trước).
- Đổi trạng thái đơn; Cancelled trả stock.
- Tra đơn: khách nhập SĐT, thấy đơn + trạng thái.
- Tổng quan admin: doanh thu (tổng đơn không cancel, gồm shipping), số đơn, thiết bị ít stock (<= 3, tính cả sold-out).
- Thêm 1 tính năng tự chọn, mô tả trong `SUBMISSION.md`.

## KHÔNG cần

Đăng nhập, thanh toán online, mã giảm giá, serial từng máy, upload ảnh, email, dark mode, layout điện thoại, deploy.

## Trạng thái hiện tại của repo

- Hoàn thành: web shop Take Ownership trọn 8 tiêu chí + 7 extras (sort, cart qua refresh, validate SĐT/email, xóa sản phẩm có xác nhận, đổi trạng thái đơn + trả stock khi hủy, tra cứu đơn theo SĐT, tổng quan admin; tự chọn: hiện tồn kho trên thẻ sản phẩm).
- Cấu trúc: `frontend/` React+Vite+TS, `backend/` FastAPI (uv), SQLite qua SQLAlchemy Core, `e2e/` Playwright (channel chrome), `package.json` root npm workspace, `pyproject.toml` + `uv.lock` ở root.
- Lệnh: `npm install`, `npm run dev`, `npm run seed`, `npm test` đều chạy đúng; `npm test` = 4 Vitest + 42 pytest + 4 e2e, tất cả pass.
- Đã có `SUBMISSION.md` ở root.

## Thứ tự nên làm (khi bấm giờ)

1. Khung: workspace + `package.json` root + backend FastAPI chạy + `npm run dev`.
2. Models + API + tự nạp seed + phục vụ ảnh.
3. Luật shipping/stock + test pytest (viết sớm).
4. Trang store (home → product → cart → checkout → confirm).
5. Trang admin (products → orders).
6. E2E Playwright.
7. Bonus nếu còn giờ.
