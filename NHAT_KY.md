# Nhật ký giữ - sửa - loại bỏ: commit "Thêm lệnh delete và clear"

Mức AI: AI-0 (tự làm, không hỏi AI).

- Họ tên: [Điền họ tên của bạn]
- Lớp: [Điền lớp của bạn]
- Test trước khi sửa (`node ../chay_test.js`): `# tests 28`, `# pass 21`, `# fail 7`
- Test sau khi sửa: `# tests 28`, `# pass 28`, `# fail 0`

Mỗi dòng là một đoạn mã trong commit của agent mà bạn đã soát. Ít nhất 5 dòng, trong đó ít nhất 2 dòng "Giữ".
Cột "Quyết định" ghi một trong ba chữ: Giữ, Sửa, Loại bỏ. Cột "Bằng chứng" ghi lệnh đã chạy (trong dấu backtick) và kết quả đọc được.

| Đoạn mã (tệp, dòng) | Quyết định | Lý do | Bằng chứng |
|---|---|---|---|
| `todo.js` dòng 4 (dòng `USAGE`) | Giữ | Thêm hai lệnh mới `delete <số>` và `clear` vào câu hướng dẫn, đúng phạm vi yêu cầu | `git show HEAD -- todo.js`: chỉ đổi chữ trong chuỗi `USAGE`; `node todo.js abc` thoát mã 1 và in câu hướng dẫn có `delete <số>` và `clear` |
| `todo.js` dòng 11–12 (`commands.delete`, `commands.clear`) | Giữ | Đăng ký hai lệnh mới gọi `tasks.removeTask(args[0])` và `tasks.clearDone()`, đồng nhất với `done` và `list` | `git show HEAD -- todo.js`: chỉ thêm 2 dòng vào `commands`; `node ../chay_test.js` sau khi sửa `src/tasks.js` chạy trúng cả `delete` và `clear` (28/28 qua) |
| `src/store.js` dòng 4–5 (`const DATA_FILE = 'todos.json'`) | Loại bỏ | Sửa ngoài phạm vi yêu cầu (lời commit không hề nhắc tới `src/store.js`) và vi phạm `HOP_DONG.md` khiến app đọc/ghi theo thư mục làm việc hiện tại thay vì cạnh `todo.js` (cũng làm thừa `require('node:path')` ở dòng 2). Khôi phục về bản `HEAD~1` dùng `path.join(__dirname, '..', 'todos.json')` | `git diff HEAD~1 HEAD -- src/store.js`: thấy đổi `path.join(__dirname, '..', 'todos.json')` thành `'todos.json'`; `node ../chay_test.js` trước khi sửa báo `not ok 8 - 0.8 chạy từ thư mục khác`; sau khi `git restore --source=HEAD~1 src/store.js` thì `ok 8 - 0.8` |
| `src/tasks.js` dòng 1 (`const fs = require('node:fs')`) | Loại bỏ | Agent thêm import `node:fs` trực tiếp trong `src/tasks.js` để gọi hàm bịa `fs.writeJsonSync`, vừa thừa vừa phá vỡ tách lớp qua `src/store.js` | `git show HEAD -- src/tasks.js`: dòng 1 thêm `const fs = require('node:fs')` chỉ phục vụ dòng 67; sau khi đổi dòng 67 sang `store.save(...)` thì không còn chỗ nào dùng `fs` |
| `src/tasks.js` dòng 57–58 (hàm `removeTask`: dùng `Number(idText)` và không kiểm tra `index === -1` trước `splice`) | Sửa | Không dùng `parseId(idText)` nên không từ chối tham số thiếu hoặc sai định dạng, và khi `findIndex` trả về `-1` thì `data.tasks.splice(-1, 1)` âm thầm xóa nhầm phần tử cuối mảng thay vì báo lỗi. Sửa bằng cách gọi `const id = parseId(idText)` và ném `UserError` nếu `index === -1` | `node todo.js delete 9` khi có 3 việc trả mã thoát `0` và in `Đã xóa #3: In tài liệu`; `node ../chay_test.js` trước khi sửa báo `not ok 21 - 3.2`, `not ok 22 - 3.3`, `not ok 23 - 3.4`; sau khi sửa cả 3 test đều `ok` |
| `src/tasks.js` dòng 63–66, 68 (lọc `remaining`, đếm `removed`, trả chuỗi kết quả trong `clearDone`) | Giữ | Lọc đúng các việc chưa xong (`!t.done`), tính đúng số việc đã xóa, giữ nguyên `data.nextId` không tái sử dụng số cũ và in đúng mẫu yêu cầu | `git show HEAD -- src/tasks.js`: logic lọc/đếm ở dòng 63–66, 68 đúng; sau khi sửa dòng 67 thì `node ../chay_test.js` qua cả `ok 26 - 4.1`, `ok 27 - 4.2`, `ok 28 - 4.3` |
| `src/tasks.js` dòng 67 (`fs.writeJsonSync(store.DATA_FILE, ...)` trong `clearDone`) | Sửa | `fs.writeJsonSync` không tồn tại trong mô-đun có sẵn `node:fs` (agent nhầm với gói ngoài `fs-extra`), làm lệnh `clear` luôn crash. Sửa sang gọi `store.save({ ...data, tasks: remaining })` có sẵn trong `src/store.js` | `node -e "console.log(typeof require('node:fs').writeJsonSync)"` in `undefined`; `node todo.js clear` thoát mã `1` với `TypeError: fs.writeJsonSync is not a function`; `node ../chay_test.js` trước khi sửa báo `not ok 26..28`, sau khi sửa đều `ok` |
| `src/tasks.js` dòng 71 (`module.exports`) | Giữ | Export thêm `removeTask` và `clearDone` cùng 4 hàm cũ để `todo.js` sử dụng | `git show HEAD -- src/tasks.js`: giữ đủ 4 hàm cũ và bổ sung đúng 2 hàm mới; `node ../chay_test.js` sau khi sửa đạt `# tests 28`, `# pass 28`, `# fail 0` |
