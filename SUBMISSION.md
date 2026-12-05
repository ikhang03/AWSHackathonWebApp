# SUBMISSION — Take Ownership web shop

## URL mở app

Chạy trên máy chủ shop (không deploy online):

```
npm install
npm run dev
```

Mở `http://localhost:5173` — store cho khách. Admin ở `http://localhost:5173/admin`.

## Nhóm

- Ngô Í Khang (thí sinh, chỉ dẫn và kiểm duyệt toàn bộ)
- Kiro + AgentWorks (bot: HackathonWebApp), theo chỉ dẫn của thí sinh.

> Lưu ý: đề yêu cầu nhóm tối thiểu 2 người, ghi đủ tên. Hiện mới có 1 thí sinh — cần thêm ít nhất 1 tên nữa trước khi nộp.

## Lệnh

| Lệnh | Tác dụng |
|---|---|
| `npm install` | Cài frontend + backend (postinstall chạy `uv sync`) |
| `npm run dev` | Chạy cả backend (8000) và frontend (5173) |
| `npm run seed` | Reset DB về 10 sản phẩm mẫu, xóa hết đơn |
| `npm test` | Vitest + pytest + Playwright e2e, một fail là fail hết |

## Đã hoàn thành (8 tiêu chí)

1. Cài + chạy, home hiện đủ 10 thiết bị đúng ảnh/giá/grade/battery.
2. Search (không phân biệt hoa/thường, bỏ dấu) + lọc danh mục + lọc grade.
3. Mua trọn chiều: giỏ → sửa số lượng → đặt → mã đơn `TO-…`; stock giảm; đơn vào admin.
4. Shipping miễn từ 500.000 ₫, dưới thì 30.000 ₫; sold-out và quá stock không mua được.
5. Admin thêm/sửa sản phẩm (grade, battery tự tắt với phụ kiện); store thấy ngay.
6. Dữ liệu sống qua restart; `npm run seed` phục hồi mẫu.
7. `npm test` pass: 4 Vitest + 42 pytest (shipping + stock + API + admin) + 4 Playwright; không console error.
8. Giao diện theo BRAND.md: font Instrument, màu palette, badge 4 màu theo grade, panel bo góc.

## Extras đã làm

- Sắp xếp theo giá (thấp/cao) và pin (cao xuống thấp).
- Giỏ hàng sống qua refresh (localStorage).
- Kiểm SĐT (10 chữ số, bắt đầu 0) và email (`name@domain.com`), sai là từ chối đơn.
- Xóa sản phẩm trong admin, có hỏi xác nhận; sản phẩm đã nằm trong đơn không xóa được (giữ lịch sử).
- Đổi trạng thái đơn (Mới → Đang giao → Hoàn tất, hoặc Hủy); hủy trả hàng vào kho, đơn đã hủy không đổi nữa.
- Tra cứu đơn theo số điện thoại, hiện trạng thái.
- Tổng quan admin: doanh thu (các đơn chưa hủy, gồm shipping), số đơn, thiết bị tồn ≤ 3 (kể cả hết hàng).
- Tự chọn: hiện số máy còn trên thẻ sản phẩm ở trang chủ (≤ 3 đổi màu cảnh báo).

## Chưa xong / giới hạn

- Không có gì trong phần bắt buộc còn thiếu.
- Chưa dùng: upload ảnh (đề không yêu cầu), đăng nhập, thanh toán online.
- Font tải từ Google Fonts lần đầu; phần còn lại chạy offline.

## Bước cài thêm

Không có. `npm install` rồi `npm run dev` là chạy.
