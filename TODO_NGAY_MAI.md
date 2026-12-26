# DANH SÁCH VIỆC CẦN BẠN HỖ TRỢ NGÀY MAI (`TODO_NGAY_MAI.md`)

> Toàn bộ mã nguồn Frontend, Database SQL, bảo mật RLS/CSP, ảnh tập thể lớp 12A8 và kiểm thử build đã được hoàn tất trong đêm. Sáng mai bạn chỉ cần làm lần lượt các bước thủ công ngắn dưới đây (tổng ~10–15 phút):

---

## 1. Cấu hình Supabase (bắt buộc để web có dữ liệu thật)
- [ ] Mở **Supabase Dashboard → SQL Editor → New query**.
- [ ] Mở file [supabase/schema.sql](./supabase/schema.sql) (đã điền sẵn email Admin `yen@gmail.com`), dán toàn bộ vào **SQL Editor** và bấm **Run**.
- [ ] Chạy tiếp file [supabase/seed.sql](./supabase/seed.sql) nếu muốn có sẵn bài mẫu ở cả 7 chuyên mục và 2 câu Hỏi–Đáp mẫu.
- [ ] Vào **Authentication → Users → Add user** → tạo tài khoản `yen@gmail.com` với mật khẩu bạn muốn (khuyến nghị đổi mật khẩu mạnh hơn và không lưu mật khẩu trong code/GitHub).

## 2. Chạy thử local & Kiểm tra thực tế
- [ ] Chạy `npm.cmd run dev` trong `d:\Project1` (hoặc `npm run dev` trong Git Bash/CMD).
- [ ] Mở trình duyệt kiểm tra:
  - Trang chủ `/` đã hiện đúng **ảnh tập thể lớp 12A8** và tên lớp **12A8**.
  - Vào `/admin/login` đăng nhập thử.
  - Vào **Tab 3 — Cài đặt Trang web**:
    - [ ] Sửa **khẩu hiệu / tiêu đề banner** theo ý bạn.
    - [ ] Dán **link Google Form khảo sát** thật (mã QR ở `/goc-tu-van` sẽ tự cập nhật).
  - Thử gửi 1 câu hỏi ẩn danh ở `/goc-tu-van` → copy mã `HT-XXXXX` → vào `/admin` trả lời → quay lại `/goc-tu-van` tra cứu thử.

## 3. Thay dữ liệu mẫu (khi bạn có nội dung thật)
- [ ] Vào `/admin` → **Tab 1 — Quản lý Nội dung**, sửa hoặc xóa các bài mẫu `(Bài mẫu)` / `(Bản mẫu)`.
- [ ] Với mọi link **Google Drive** (sách PDF, PowerPoint, album ảnh), nhớ bật quyền chia sẻ **"Bất kỳ ai có đường liên kết đều xem được"**.

## 4. Đưa web lên mạng (GitHub + Cloudflare Pages)
- [ ] Khởi tạo Git (nếu chưa có) và push lên GitHub (`.gitignore` đã chặn sẵn `.env.local` và `node_modules/`).
- [ ] Trên **Cloudflare Pages**, nối với repo GitHub:
  - Build command: `npm run build`
  - Output directory: `dist`
  - Thêm biến môi trường `VITE_SUPABASE_URL` và `VITE_SUPABASE_PUBLISHABLE_KEY` (hoặc `VITE_SUPABASE_ANON_KEY`).
- [ ] *(Tùy chọn để giữ Supabase Free không ngủ đông)* Vào GitHub repo → **Settings → Secrets and variables → Actions**, thêm 2 secret `VITE_SUPABASE_URL` và `VITE_SUPABASE_ANON_KEY` (hoặc Publishable key) để workflow `.github/workflows/supabase-keepalive.yml` chạy tự động mỗi 3 ngày.

---

### Ghi chú nhỏ đã xử lý giúp bạn
- Ảnh nền lớp **12A8** bạn gửi đã được lưu vào [public/images/hero-12a8.jpg](./public/images/hero-12a8.jpg) (293 KB, giữ nguyên chất lượng đẹp) và căn khung `object-[50%_78%]` để hiển thị rõ đủ các gương mặt lớp.
- Phát hiện `.env.local` đang dùng `VITE_SUPABASE_PUBLISHABLE_KEY` nên tôi đã cho `src/lib/supabase.ts` tự động nhận **cả `VITE_SUPABASE_PUBLISHABLE_KEY` lẫn `VITE_SUPABASE_ANON_KEY`**, không làm ảnh hưởng file `.env.local` của bạn.
