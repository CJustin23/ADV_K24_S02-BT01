# So sánh Vibe coding (`todo-vibe`) và Plan mode (`todo-plan`)

- Ngày so sánh: 08/12/2026
- Lệnh đo số liệu: `node kiem_tra.mjs so-sanh todo-vibe todo-plan`

| Tiêu chí (đo được) | Lấy từ | Vibe coding (`todo-vibe`) | Plan mode (`todo-plan`) |
|---|---|---|---|
| Số chỗ hỏng | Số dòng Sửa và Quay lui trong nhật ký | 0 | 0 |
| Số lần quay lui | Bảng số liệu | 0 | 0 |
| Số tệp bị đổi, cộng bốn lần | `kiem_tra.mjs so-sanh` | 8 (2 + 2 + 2 + 2) | 8 (2 + 2 + 2 + 2) |
| Số test qua ngay sau khi agent xong, từng lần | Bảng số liệu | Lần 0: 8/8; Lần 1: 12/12; Lần 2: 19/19; Lần 3: 25/25 | Lần 0: 8/8; Lần 1: 12/12; Lần 2: 19/19; Lần 3: 25/25 |
| Số lượt gửi cho agent | Bảng số liệu | 4 (1 + 1 + 1 + 1) | 5 (1 + 1 + 2 + 1) |

## Kết luận

Trong lần đo này, cả `todo-vibe` và `todo-plan` đều ghi nhận 0 chỗ hỏng phải sửa hoặc quay lui, 0 lần quay lui và đạt lần lượt 8/8, 12/12, 19/19, 25/25 test qua ngay sau khi agent xong ở cả bốn lần giao việc. Tổng số tệp bị đổi cộng bốn lần theo `kiem_tra.mjs so-sanh` của hai repo đều là 8 (mỗi lần gồm `todo.js` và `NHAT_KY.md`), cho thấy phạm vi thay đổi ở cả hai chế độ đều được kiểm soát chặt. Chế độ lập kế hoạch (`todo-plan`) tốn 5 lượt gửi cho agent — nhiều hơn 4 lượt của `todo-vibe` đúng 1 lượt góp ý kế hoạch ở Lần 2 — nhưng đổi lại đã chặn sớm phần mở rộng `--due=` ngoài phạm vi và chốt rõ cách lưu chuỗi ngày `YYYY-MM-DD` trước khi sửa mã. Vì kết quả của agent không cố định giữa hai lần chạy, một lần so sánh duy nhất với 0 chỗ hỏng ở cả hai repo chưa đủ để rút ra kết luận chung cho mọi bài toán hay mọi lần chạy khác.
