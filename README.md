# Web Lớp 12A8 — Học tập, Hướng nghiệp & Kết nối

Trang web lưu trữ tài liệu, video bài giảng, sản phẩm học sinh, sách truyền cảm hứng, hoạt động lớp và hộp thư tư vấn ẩn danh dành cho tập thể **12A8**.

- **Công nghệ:** React + Vite + TypeScript + Tailwind CSS + Supabase (PostgreSQL, Auth, Storage) + Cloudflare Pages.
- **Ảnh nền mặc định:** Đã tích hợp sẵn ảnh tập thể lớp 12A8 tại `public/images/hero-12a8.jpg`.
- **Chi tiết kiến trúc:** Xem [SPEC.md](./SPEC.md).
- **Việc cần làm thủ công ngày mai:** Xem [TODO_NGAY_MAI.md](./TODO_NGAY_MAI.md).

---

## Hướng dẫn triển khai 3 bước

### Bước 1: Thiết lập Supabase
1. Mở **Supabase Dashboard → SQL Editor**.
2. Dán toàn bộ nội dung [supabase/schema.sql](./supabase/schema.sql) → ở cuối file thay `'admin@example.com'` bằng **email Admin thật** → bấm **Run**.
3. (Tùy chọn) Chạy thêm [supabase/seed.sql](./supabase/seed.sql) để có dữ liệu mẫu cho cả 7 chuyên mục.
4. Vào **Authentication → Users → Add user**, tạo tài khoản với đúng email Admin đã điền ở bước 2.

### Bước 2: Chạy thử ở máy (Local)
1. Sao chép `.env.example` thành `.env.local` (nếu chưa có) và điền:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY` (hoặc `VITE_SUPABASE_ANON_KEY`)
2. Cài đặt & chạy:
   ```bash
   npm install
   npm run dev
   ```
   *(Lưu ý trên Windows PowerShell nếu bị chặn `npm.ps1`, dùng `npm.cmd run dev`.)*

### Bước 3: Đẩy lên GitHub & Deploy Cloudflare Pages
1. Tạo repository GitHub mới và push code lên (`.env.local` đã được `.gitignore` chặn an toàn).
2. Vào **Cloudflare Pages → Create a project → Connect to Git**.
3. Cấu hình build:
   - **Framework preset:** `Vite`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. Thêm **Environment variables** trên Cloudflare Pages:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY` (hoặc `VITE_SUPABASE_ANON_KEY`)
5. Deploy! File `public/_redirects` và `public/_headers` đã được cấu hình sẵn để không lỗi 404 khi reload trang con và bảo mật CSP.
