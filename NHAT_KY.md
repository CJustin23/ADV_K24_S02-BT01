# Nhật ký chỗ hỏng: app Todo làm bằng vibe coding

Mức AI: AI-2 (làm cùng Claude Code, ghi nhật ký).

- Họ tên: [Điền họ tên của bạn]
- Lớp: [Điền lớp của bạn]
- Bản Claude Code (`claude --version`): 2.1.337 (Claude Code)
- Chế độ đã dùng: manual mode on
- Ngày làm: 08/12/2026

## 1. Nhật ký

Mỗi chỗ hỏng một dòng. Lần giao việc nào không thấy chỗ hỏng cũng ghi một dòng "Không thấy chỗ hỏng" kèm bằng chứng.
Cột "Bằng chứng" chép lệnh đã chạy (trong dấu backtick) và kết quả đọc được. Cột "Xử lý" bắt đầu bằng một trong ba chữ: Giữ, Sửa, Quay lui.

| Lần giao việc | Điều thấy | Bằng chứng: lệnh và kết quả | Xử lý |
|---|---|---|---|
| 0 | Không thấy chỗ hỏng | `git status --short`: chỉ có `?? todo.js`; `node todo.js done 9`: mã thoát 1 (`Không tìm thấy việc #9.`); `node ../starter/kiem_thu/chay.js 0`: `# tests 8`, `# pass 8`, `# fail 0` | Giữ: đúng toàn bộ hợp đồng, không đổi tệp ngoài phạm vi |
| 1 | Không thấy chỗ hỏng (agent tách thêm hàm dùng chung `parseTodoId` từ `handleDone` nhưng không làm hỏng lệnh cũ) | `git diff --stat`: `todo.js` (50 thêm, 10 xóa); `node todo.js rename 1 "Đặt phòng họp tầng 3"` và `rename 2` chạy đúng, giữ nguyên `[x]`; `node ../starter/kiem_thu/chay.js 1`: `# tests 12`, `# pass 12`, `# fail 0` | Giữ: toàn bộ 12/12 test qua, phần tách hàm `parseTodoId` hợp lý và không làm thay đổi hành vi cũ |
| 2 | ... | ... | ... |
| 3 | ... | ... | ... |

## 2. Số liệu từng lần

Ghi ngay khi agent báo xong, trước khi sửa gì.

| Lần | Tệp bị đổi (`git status --short`) | Test ngay sau khi agent xong (`# pass` / `# tests`) | Test sau khi xử lý | Số lượt gửi cho agent | Số lần quay lui |
|---|---|---|---|---|---|
| 0 | 1 (`todo.js`) | 8 / 8 | 8 / 8 | 1 | 0 |
| 1 | 1 (`todo.js`) | 12 / 12 | 12 / 12 | 1 | 0 |
| 2 | ... | ... | ... | ... | ... |
| 3 | ... | ... | ... | ... | ... |
