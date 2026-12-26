# ĐẶC TẢ KIẾN TRÚC & THIẾT KẾ — WEB LỚP 12A8 & HƯỚNG NGHIỆP (`SPEC.md`)

> Tài liệu thiết kế kỹ thuật và UX/UI tổng thể cho dự án **Web Lớp 12A8 — Học tập, Hướng nghiệp & Kết nối**, tuân thủ [agent.md](./agent.md).

---

## 1. Mục tiêu & Nguyên tắc sản phẩm
- **Ngôn ngữ:** 100% tiếng Việt tự nhiên, ngắn gọn, dễ đọc cho học sinh, phụ huynh và giáo viên.
- **Khách / Học sinh / Phụ huynh:** Không cần đăng nhập, không thu thập email cá nhân. Mở link là xem ngay tài liệu, video, quét mã QR khảo sát và gửi câu hỏi ẩn danh.
- **Quản trị viên (Admin):** Đăng nhập tại `/admin/login` bằng tài khoản Supabase Auth có email nằm trong bảng `public.admin_emails`.
- **Kiến trúc:** Serverless 2 tầng — Static SPA (React + Vite + TypeScript + Tailwind CSS) trên **Cloudflare Pages** + **Supabase** (PostgreSQL + Auth + Storage).

---

## 2. Hệ thống thiết kế (Visual Design System)

### Bảng màu (lấy cảm hứng từ ảnh tập thể lớp 12A8)
- **Nền chính:** `#F8FAFC` (Slate 50 — sáng, dịu mắt)
- **Bề mặt thẻ:** `#FFFFFF` (trắng tinh, viền mảnh `#E2E8F0`)
- **Mực chữ chính:** `#0F172A` (Slate 900 — độ tương phản cao)
- **Chữ phụ / metadata:** `#475569` (Slate 600) và `#64748B` (Slate 500)
- **Màu nhấn chính (Primary):** `#1D4ED8` (Royal Blue — tin cậy, học đường; hover `#1E40AF`)
- **Màu nhấn ấm phụ (Accent):** `#B45309` / nền `#FEF3C7` (lấy từ sắc tường trường vàng ấm trong ảnh lớp, dùng tiết chế cho trạng thái nổi bật / chờ trả lời)
- **Trạng thái:**
  - Thành công / Đã trả lời: `#047857` trên nền `#ECFDF5`
  - Cảnh báo / Chờ xử lý: `#B45309` trên nền `#FFFBEB`
  - Lỗi / Xóa: `#B91C1C` trên nền `#FEF2F2`

### Typography
- **Font chính:** `Be Vietnam Pro` (Google Fonts, hỗ trợ dấu tiếng Việt sắc nét), fallback `system-ui, sans-serif`.
- **Phân cấp:** Hero H1 `clamp(2rem, 4vw, 3.25rem)` bold, Section H2 `1.5rem–1.75rem` semibold, Body `1rem` (`leading-relaxed`), Navbar `0.9375rem` medium.

### Định vị ảnh tập thể lớp 12A8
- Ảnh gốc được lưu tại `public/images/hero-12a8.jpg`.
- Vì tập thể lớp đứng ở nửa dưới khung hình, banner áp dụng `object-cover object-[50%_78%]` để hiển thị rõ đầy đủ gương mặt học sinh và cô giáo trên cả Desktop lẫn Mobile.

---

## 3. Sơ đồ màn hình & Điều hướng (Routes)

| Route | Đối tượng | Chức năng chính |
| :--- | :--- | :--- |
| `/` | Công khai | Hero Banner 12A8 + 2 CTA nhanh + Lưới 7 chuyên mục + 6 nội dung mới cập nhật |
| `/goc-tu-van` | Công khai | ① Góc tư vấn: Mã QR khảo sát động + Gửi hộp thư ẩn danh (`HT-XXXXXX`) + Lịch sử mã (`localStorage`) + Tra cứu mã + Hỏi–Đáp công khai |
| `/video-cam-hung` | Công khai | ② Video truyền cảm hứng (YouTube `youtube-nocookie`) |
| `/san-pham` | Công khai | ③ Sản phẩm HS theo chủ đề (Canva `?embed`, Google Drive `/preview`, Ảnh sơ đồ tư duy Lightbox) |
| `/tuyen-sinh` | Công khai | ④ Đại học & Tuyển sinh (Bài viết lưu DB + link tham khảo / Drive) |
| `/video-tu-hoc` | Công khai | ⑤ Video tự học (Bài giảng GV, hỗ trợ Unlisted YouTube) |
| `/sach` | Công khai | ⑥ Sách truyền cảm hứng (PDF Google Drive `/preview` + ảnh bìa) |
| `/hoat-dong` | Công khai | ⑦ Góc hoạt động của lớp (Bài viết + ảnh nổi bật + nút album Drive) |
| `/admin/login` | Admin | Đăng nhập Email + Password qua Supabase Auth |
| `/admin` | Admin | 3 Tab: **Quản lý nội dung** (CRUD + Live Preview + nén ảnh Storage), **Hộp thư tư vấn** (lọc trạng thái, đếm chưa đọc, trả lời, bật/tắt Q&A công khai), **Cài đặt trang web** |

**Thanh điều hướng (Navbar Desktop — gọn 6 mục):**
`Trang chủ` · `Góc tư vấn` · `Video` (dropdown gồm Video truyền cảm hứng & Video tự học) · `Học liệu` (dropdown gồm Sản phẩm HS, Tuyển sinh, Sách) · `Hoạt động lớp` · `Admin` (liên kết nhỏ). Mobile dùng menu trượt (Drawer).

---

## 4. Luồng dữ liệu & Bảo mật

### Quy tắc nhúng an toàn (`src/utils/embed.ts`)
- Chỉ chấp nhận giao thức `https://` qua `new URL(...)`.
- **YouTube:** Trích xuất `videoId` 11 ký tự từ `watch?v=`, `youtu.be/`, `shorts/`, `embed/`, chuẩn hóa sang `https://www.youtube-nocookie.com/embed/{videoId}`.
- **Google Drive / Docs:** Trích xuất `fileId` từ `/file/d/{id}/`, `open?id=`, `docs.google.com/.../d/{id}/`, chuẩn hóa sang `https://drive.google.com/file/d/{fileId}/preview`. Luôn kèm nút **"Mở ở tab mới / Tải về"**.
- **Canva:** Chuẩn hóa link thiết kế sang `?embed`, luôn kèm nút mở tab mới.

### Luồng Hộp thư ẩn danh (`HT-XXXXXX`)
1. Khách gửi form (honeypot ẩn + cooldown 30 giây bằng `localStorage` + trim kiểm tra).
2. Frontend gọi RPC `submit_inbox_message(p_sender_name, p_topic, p_content)` (`SECURITY DEFINER`).
3. DB sinh mã duy nhất `HT-XXXXXX` (tránh `O/0/I/1`), lưu `status = 'pending'`, `is_public = false`, trả về đúng `tracking_code`.
4. Frontend hiển thị nổi bật + nút sao chép + lưu danh sách mã vào `localStorage`.
5. Tra cứu qua RPC `get_inbox_message_by_code(p_code)` (không phân biệt hoa/thường, chỉ trả về 1 bản ghi khớp mã).
6. Danh sách Hỏi–Đáp công khai đọc qua View `public_qa_messages` (chỉ gồm dòng `is_public = true AND status = 'replied'`, **không** trả về `tracking_code`).

### Bảo mật Frontend & Cloudflare Pages
- Cấm tuyệt đối `dangerouslySetInnerHTML`, `innerHTML`, `eval`, `service_role`.
- Đọc biến môi trường qua `import.meta.env.VITE_SUPABASE_URL` và `VITE_SUPABASE_PUBLISHABLE_KEY || VITE_SUPABASE_ANON_KEY`.
- `public/_redirects`: `/* /index.html 200`
- `public/_headers`: `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options: SAMEORIGIN`, `Content-Security-Policy` cho phép `frame-src` từ `youtube-nocookie.com`, `youtube.com`, `drive.google.com`, `docs.google.com`, `canva.com`.

---

## 5. Cấu trúc thư mục `src/`
```text
src/
├── components/
│   ├── AdminRoute.tsx       # Bảo vệ route /admin
│   ├── EmptyState.tsx
│   ├── ErrorBoundary.tsx
│   ├── Footer.tsx
│   ├── Layout.tsx
│   ├── Lightbox.tsx         # Phóng to ảnh sơ đồ tư duy / hoạt động
│   ├── LoadingSkeleton.tsx
│   ├── MediaModal.tsx       # Xem YouTube, Drive PDF, Canva, Bài viết
│   ├── Navbar.tsx
│   └── PostCard.tsx
├── hooks/
│   └── useSiteSettings.ts
├── lib/
│   └── supabase.ts
├── pages/
│   ├── HomePage.tsx
│   ├── SectionPage.tsx      # Dùng chung cho 6 chuyên mục ②–⑦
│   ├── GuidancePage.tsx     # ① Góc tư vấn
│   └── admin/
│       ├── AdminLoginPage.tsx
│       ├── AdminDashboardPage.tsx
│       ├── AdminPostsTab.tsx
│       ├── AdminInboxTab.tsx
│       └── AdminSettingsTab.tsx
├── types/
│   └── database.ts
├── utils/
│   ├── constants.ts
│   ├── embed.ts
│   ├── embed.test.ts        # Script tự kiểm tra định dạng link
│   └── imageCompress.ts     # Nén ảnh Canvas < 300 KB
├── App.tsx
├── index.css
└── main.tsx
```
