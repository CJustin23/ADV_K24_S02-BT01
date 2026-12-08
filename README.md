# AIDD Session 02 — Bài tập 1: Vibe coding app Todo và phản biện mã AI

Repository chứa đầy đủ bài làm (phần Bắt buộc Chặng 1–6 và phần Nâng cao Chặng 7), lưu giữ đúng thứ tự từng commit theo tiến trình thực hành.

## Cấu trúc thư mục trên nhánh `main`

- `todo-vibe/` — **Chặng 1–5 (Vibe coding)**: App Todo CLI và `NHAT_KY.md` (đạt **21/21** mục `kiem_tra.mjs`, **25/25** test qua).
- `phan_bien_ma_ai/todo-ai/` — **Chặng 6 (Phản biện mã AI)**: Bản sửa 3 lỗi trong commit `7af84e5` của agent và `NHAT_KY.md` (đạt **13/13** mục `kiem_tra.mjs phan-bien`, tăng từ **21/28** lên **28/28** test qua).
- `todo-plan/` — **Chặng 7 (Nâng cao — Plan mode)**: App Todo CLI làm ở chế độ lập kế hoạch, `NHAT_KY.md` và bảng so sánh `SO_SANH.md` (đạt **21/21** mục `kiem_tra.mjs`, **25/25** test qua).

## Các nhánh độc lập (giữ nguyên repo git gốc cho `kiem_tra.mjs`)

Ngoài nhánh `main` tổng hợp đủ cả 3 phần theo đúng thứ tự commit, mỗi repo gốc còn được đẩy nguyên vẹn lên nhánh riêng để có thể checkout trực tiếp và chạy `kiem_tra.mjs`:

| Nhánh | Nội dung | Số commit | Kết quả `kiem_tra.mjs` |
|---|---|---:|---|
| `todo-vibe` | Repo gốc Chặng 1–5 (`Chuẩn bị` → `Lần 0..3`) | 5 | 21/21 mục đạt (25/25 test) |
| `phan-bien` | Repo gốc Chặng 6 (giữ nguyên 3 commit `9775567`, `059a64c`, `7af84e5` + commit sửa) | 4 | 13/13 mục đạt (28/28 test) |
| `todo-plan` | Repo gốc Chặng 7 (`Chuẩn bị` → `Lần 0..3` + `SO_SANH.md`) | 6 | 21/21 mục đạt (25/25 test) |
