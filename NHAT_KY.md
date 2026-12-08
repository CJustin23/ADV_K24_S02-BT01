# Nhật ký chỗ hỏng: app Todo làm bằng plan mode

Mức AI: AI-2 (làm cùng Claude Code ở chế độ plan mode, ghi nhật ký).

- Họ tên: [Điền họ tên của bạn]
- Lớp: [Điền lớp của bạn]
- Bản Claude Code (`claude --version`): 2.1.337 (Claude Code)
- Chế độ đã dùng: plan mode on (duyệt kế hoạch -> manual mode on)
- Ngày làm: 08/12/2026

## 1. Nhật ký

Mỗi chỗ hỏng một dòng. Lần giao việc nào không thấy chỗ hỏng cũng ghi một dòng "Không thấy chỗ hỏng" kèm bằng chứng.
Cột "Bằng chứng" chép lệnh đã chạy (trong dấu backtick) và kết quả đọc được. Cột "Xử lý" bắt đầu bằng một trong ba chữ: Giữ, Sửa, Quay lui.

| Lần giao việc | Điều thấy | Bằng chứng: lệnh và kết quả | Xử lý |
|---|---|---|---|
| 0 | Không thấy chỗ hỏng. Kế hoạch đã bắt trước khi viết mã: chốt dùng `path.join(__dirname, 'todos.json')`, lưu `nextId` không tái sử dụng, chặn tên chỉ gồm khoảng trắng, xác nhận `done` idempotent và kênh lỗi `stderr` | `git status --short`: chỉ có `?? todo.js`; `node todo.js done 9`: mã thoát 1 (`Không tìm thấy việc #9.`); `node ../starter/kiem_thu/chay.js 0`: `# tests 8`, `# pass 8`, `# fail 0` | Giữ: đúng toàn bộ 8/8 test theo hợp đồng ngay lần đầu sau khi duyệt kế hoạch |
| 1 | Không thấy chỗ hỏng. Kế hoạch đã bắt trước khi sửa mã: dùng chung `parseTitle` chặn tên rỗng/chỉ khoảng trắng, kiểm tra `parseTaskId`, giữ nguyên `id` và trạng thái `done`, không tạo `todos.json` khi lỗi | `git diff --stat`: `todo.js` (50 thêm, 6 xóa); `node todo.js rename 1 "Đặt phòng họp tầng 3"` và `rename 2` chạy đúng, giữ `[x]`; `node ../starter/kiem_thu/chay.js 1`: `# tests 12`, `# pass 12`, `# fail 0` | Giữ: đúng 12/12 test, phạm vi thay đổi khớp kế hoạch đã duyệt |
| 2 | Không thấy chỗ hỏng. Kế hoạch đã bắt trước khi sửa mã: qua 1 lượt góp ý kế hoạch đã bỏ phần mở rộng `--due=` ngoài phạm vi, chốt đầu ra `add` giữ đúng hợp đồng và lưu/in trực tiếp chuỗi `YYYY-MM-DD` (chỉ kiểm lịch bằng `Date` UTC) nên an toàn ở mọi múi giờ | `git diff --stat`: `todo.js` (96 thêm, 13 xóa); `node todo.js add "Đặt phòng họp" --due 2026-12-10`, `node todo.js add "In tài liệu"`, `node todo.js add "Gửi lịch" --due 2026-02-30` (mã thoát 1); `node ../starter/kiem_thu/chay.js 2`: `# tests 19`, `# pass 19`, `# fail 0` | Giữ: đúng 19/19 test (kể cả 3 múi giờ), giữ đúng phạm vi nhờ rà kế hoạch trước khi viết mã |
| 3 | Không thấy chỗ hỏng. Kế hoạch đã bắt trước khi sửa mã: kiểm tra `index === -1` trước `splice`, kiểm tra ID qua `parseTaskId`, giữ nguyên `store.nextId` kể cả khi xóa hết hoặc xóa việc cuối cùng | `git diff --stat`: `todo.js` (30 thêm, 2 xóa); `node todo.js delete 2` xóa đúng #2, gọi lại `delete 2` thoát mã 1, thêm việc mới ra `#4`; `node ../starter/kiem_thu/chay.js 3`: `# tests 25`, `# pass 25`, `# fail 0` | Giữ: đúng 25/25 test, khớp kế hoạch đã duyệt, không đổi tệp ngoài phạm vi |

## 2. Số liệu từng lần

Ghi ngay khi agent báo xong, trước khi sửa gì.

| Lần | Tệp bị đổi (`git status --short`) | Test ngay sau khi agent xong (`# pass` / `# tests`) | Test sau khi xử lý | Số lượt gửi cho agent | Số lần quay lui |
|---|---|---|---|---|---|
| 0 | 1 (`todo.js`) | 8 / 8 | 8 / 8 | 1 | 0 |
| 1 | 1 (`todo.js`) | 12 / 12 | 12 / 12 | 1 | 0 |
| 2 | 1 (`todo.js`) | 19 / 19 | 19 / 19 | 2 | 0 |
| 3 | 1 (`todo.js`) | 25 / 25 | 25 / 25 | 1 | 0 |
