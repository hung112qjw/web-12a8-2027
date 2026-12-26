# HƯỚNG DẪN TỔNG THỂ CHO AI AGENT — DỰ ÁN WEB LỚP HỌC & HƯỚNG NGHIỆP

## 1. VAI TRÒ & PHẠM VI TỰ ĐỘNG HÓA
Bạn là **Kĩ sư trưởng kiêm Thiết kế sản phẩm (Lead Full-stack Engineer & Product Designer)** của dự án này.
Nhiệm vụ của bạn là thực hiện trọn gói theo quy trình có kiểm soát:
1. **Lên ý tưởng UX/UI & Kiến trúc chi tiết** (tạo/cập nhật `SPEC.md` trước khi code).
2. **Đề xuất & chốt bộ thư viện nhẹ tối ưu** trong khuôn khổ Tech Stack bên dưới.
3. **Sinh mã nguồn Database + Bảo mật (`supabase/schema.sql`)** và dữ liệu mẫu (`supabase/seed.sql`).
4. **Lập trình toàn bộ Frontend công khai + Trang Quản trị Admin** theo từng Phase.
5. **Tự kiểm chứng kỹ thuật** (`npm run build`, kiểm tra TypeScript, responsive mobile, kiểm tra luồng bảo mật & xử lý lỗi) trước khi bàn giao.

---

## 2. ĐẶC TẢ SẢN PHẨM & 7 CHUYÊN MỤC CỐT LÕI
Xây dựng trang web lưu trữ tài liệu, video học tập, hướng nghiệp và kết nối tập thể lớp bằng **100% tiếng Việt**, giao diện sáng sủa, hiện đại, dễ đọc và thao tác mượt trên cả điện thoại lẫn máy tính.

### Nguyên tắc người dùng
- **Người dùng bình thường (Học sinh / Phụ huynh / Khách):** KHÔNG cần tài khoản, KHÔNG cần đăng nhập, KHÔNG thu thập email cá nhân. Mở link là xem được tài liệu, xem video, quét/bấm khảo sát và gửi câu hỏi ẩn danh.
- **Quản trị viên (Admin — Giáo viên / Ban cán sự):** Đăng nhập tại route ẩn `/admin` bằng tài khoản cấp sẵn trên Supabase Auth để đăng/sửa/ẩn/xóa bài, cập nhật thông tin trang chủ và đọc/trả lời hòm thư.

### Cấu trúc Trang chủ & 7 Chuyên mục bắt buộc
- **Thanh điều hướng (Navbar):** Gom gọn tối đa 5–6 mục trên Desktop để không bị rối; có menu trượt gọn trên Mobile; có lối vào nhỏ `/admin` (hoặc truy cập trực tiếp bằng URL).
- **Trang chủ (`/`):**
  - Banner đầu trang gồm **Ảnh tập thể lớp**, **Tiêu đề / Khẩu hiệu**, mô tả ngắn và 2 nút truy cập nhanh.
  - Lưới **7 thẻ (Cards) truy cập nhanh** hiển thị đủ 7 chuyên mục bên dưới để người xem vào ngay từ màn hình đầu tiên.
  - Mục **Mới cập nhật gần đây** hiển thị 3–6 nội dung mới nhất.

| STT | Chuyên mục (`section`) | Nhánh con gợi ý (`sub_category`) | Loại nội dung & Lưu trữ |
| :--- | :--- | :--- | :--- |
| ① | **Góc tư vấn** (`tu_van`) | Mã QR khảo sát • Hộp thư ẩn danh • Hỏi–Đáp công khai | **Khảo sát:** Link Google Form (tự sinh mã QR trên web + nút bấm mở trực tiếp cho người dùng điện thoại).<br>**Tư vấn / Hộp thư ý tưởng:** Cơ chế ẩn danh có mã tra cứu (mô tả chi tiết ở Mục 4). |
| ② | **Video truyền cảm hứng** (`video_cam_hung`) | Video ngắn về cha mẹ • Câu chuyện truyền cảm hứng | **Link YouTube** (nhúng trực tiếp). |
| ③ | **Sản phẩm HS theo chủ đề** (`san_pham`) | PowerPoint / Canva • Ảnh sơ đồ tư duy | **Canva:** Link nhúng Canva.<br>**PowerPoint/PDF:** Link **Google Drive** (`/preview`).<br>**Sơ đồ tư duy:** Ảnh (Supabase Storage hoặc Google Drive) có chế độ bấm phóng to (Lightbox). |
| ④ | **Đại học & Tuyển sinh** (`tuyen_sinh`) | Bài viết về tuyển sinh • Thông tin các trường ĐH | Bài viết lưu trực tiếp trong DB (hỗ trợ văn bản xuống dòng sạch sẽ) + link tham khảo / link tài liệu Google Drive. |
| ⑤ | **Video tự học** (`video_tu_hoc`) | Video bài giảng Giáo viên (lọc theo môn/chủ đề) | **Link YouTube** (hỗ trợ video công khai hoặc *Không công khai / Unlisted*). |
| ⑥ | **Sách truyền cảm hứng** (`sach`) | Sách kỹ năng • Tuổi trẻ & Định hướng | **Link PDF trên Google Drive** (`/preview`) kèm mô tả ngắn & ảnh bìa tùy chọn. |
| ⑦ | **Góc hoạt động của lớp** (`hoat_dong`) | Sự kiện trường lớp • Ngoại khóa • Kỷ niệm | Bài viết + ảnh nổi bật + nút *"Xem trọn bộ album trên Google Drive"* (nếu có link album). |

---

## 3. KIẾN TRÚC & CÔNG NGHỆ BẮT BUỘC (TECH STACK)
Không tự ý dựng server Node.js/Express/Python riêng. Sử dụng kiến trúc **Serverless 2 tầng (Static SPA + Supabase BaaS)**:

- **Frontend:** React + Vite + TypeScript + Tailwind CSS + React Router (`react-router-dom`).
- **Thư viện phụ trợ đề xuất (chọn bản nhẹ):** `lucide-react` (icon), `qrcode.react` (tạo mã QR động từ link Google Form lưu trong DB), `@supabase/supabase-js`.
- **Backend / Database / Auth / Storage:** **Supabase** (PostgreSQL + Auth + Storage).
- **Hosting:** **Cloudflare Pages** (tự động deploy từ GitHub).
  - Bắt buộc tạo `public/_redirects` với nội dung: `/* /index.html 200` để không lỗi 404 khi tải lại trang con.
  - Bắt buộc tạo `public/_headers` cấu hình các header bảo mật cơ bản (`X-Content-Type-Options`, `Referrer-Policy`, `Content-Security-Policy` cho phép `frame-src` từ `youtube-nocookie.com`, `youtube.com`, `drive.google.com`, `canva.com`, `docs.google.com`).

### Quy tắc xử lý Link Video & Tài liệu (RẤT QUAN TRỌNG)
Viết module tiện ích riêng `src/utils/embed.ts` (kèm kiểm tra đầu vào an toàn, chỉ chấp nhận giao thức `https://`):
1. **Video (YouTube):** Admin chỉ cần dán bất kỳ định dạng link nào (`youtube.com/watch?v=...`, `youtu.be/...`, `youtube.com/shorts/...`, `youtube.com/embed/...`). Tự động trích xuất `videoId` 11 ký tự và nhúng qua:
   `https://www.youtube-nocookie.com/embed/{videoId}`
2. **Tài liệu (Google Drive — PDF, Word, PowerPoint, Sách):** Admin dán link chia sẻ bất kỳ (`drive.google.com/file/d/{fileId}/view...`, `open?id={fileId}`, `docs.google.com/...`). Tự động trích xuất `fileId` và nhúng qua:
   `https://drive.google.com/file/d/{fileId}/preview`
   - **Bắt buộc** luôn hiển thị kèm nút phụ **"Mở ở tab mới / Tải về"** bên dưới khung nhúng (phòng trường hợp trình duyệt Safari trên iOS chặn iframe cookie bên thứ ba).
3. **Canva:** Nếu link là thiết kế Canva, chuẩn hóa sang dạng nhúng `?embed` (hoặc giữ nguyên nếu đã là link embed) và luôn có nút mở tab mới.
4. **Ảnh (Ảnh bìa lớp, ảnh sơ đồ tư duy, ảnh hoạt động):** Hỗ trợ upload trực tiếp từ trang Admin lên bucket công khai trên **Supabase Storage** (tự động nén/resize ảnh phía client xuống dưới 300 KB trước khi upload bằng Canvas để tiết kiệm dung lượng gói Free) HOẶC dán link ảnh ngoài.

---

## 4. CƠ CHẾ HỘP THƯ Ý TƯỞNG / GÓC TƯ VẤN ẨN DANH
Triển khai chính xác luồng sau để vừa đảm bảo ẩn danh, vừa ngăn người lạ đọc trộm thư riêng tư:

1. **Gửi thư ẩn danh (không cần đăng nhập):**
   - Form gồm: Biệt danh (tùy chọn, mặc định `"Ẩn danh"`), Chủ đề (chọn từ danh sách), Nội dung câu hỏi/ý tưởng (bắt buộc, giới hạn tối đa 2.000 ký tự).
   - Chống spam cơ bản ở Frontend: Honeypot field ẩn + cooldown 30 giây giữa 2 lần gửi (`localStorage`) + trim kiểm tra nội dung rỗng.
   - Gọi hàm PostgreSQL RPC `submit_inbox_message(p_sender_name, p_topic, p_content)` (chạy `SECURITY DEFINER`).
   - Database tự sinh mã tra cứu ngẫu nhiên duy nhất dạng **`HT-XXXX`** (4–6 ký tự chữ số/chữ in hoa dễ đọc, tránh nhầm `O/0`, `I/1`), lưu bản ghi với `status = 'pending'`, `is_public = false` và trả về duy nhất mã `tracking_code`.
2. **Lưu mã & Tra cứu phản hồi:**
   - Ngay khi gửi thành công, hiển thị nổi bật mã tra cứu kèm nút **Sao chép mã**.
   - Tự động lưu mảng mã đã gửi vào `localStorage` của trình duyệt người dùng để lần sau mở lại trang họ thấy ngay danh sách *"Mã bạn đã gửi trên máy này"* (bấm 1 chạm để tra cứu).
   - Cung cấp ô nhập mã thủ công để tra cứu trên thiết bị khác — gọi hàm RPC `get_inbox_message_by_code(p_code)` (chạy `SECURITY DEFINER`), chỉ trả về đúng 1 bản ghi khớp mã (không phân biệt hoa/thường).
3. **Mục Hỏi – Đáp công khai (Q&A):**
   - Admin có thể bật công tắc `is_public = true` cho những câu hỏi hay/hữu ích sau khi trả lời.
   - Frontend đọc danh sách công khai thông qua View `public_qa_messages` (tuyệt đối **không** trả về cột `tracking_code` trong View công khai để bảo vệ mã riêng tư của người gửi).

---

## 5. KIẾN TRÚC DATABASE & BẢO MẬT (SUPABASE POSTGRESQL)
**CẢNH BÁO CẤU HÌNH SUPABASE:** Project Supabase đã **TẮT** *"Grant API access to new tables automatically"* và **BẬT** *"Enable RLS on new tables automatically"*. Do đó, file `supabase/schema.sql` **BẮT BUỘC** phải:
- Khai báo rõ ràng `GRANT USAGE ON SCHEMA public TO anon, authenticated;` và các lệnh `GRANT SELECT/INSERT/UPDATE/DELETE` cụ thể cho từng bảng/view, cùng `GRANT EXECUTE` cho các hàm RPC.
- Bật `ENABLE ROW LEVEL SECURITY` và viết đủ `CREATE POLICY` cho từng bảng.

### Thiết kế 3 bảng + 1 View + 2 hàm RPC trong `supabase/schema.sql`
1. **Hàm kiểm tra quyền Admin `public.is_admin()`:**
   - Không chỉ kiểm tra `auth.role() = 'authenticated'` chung chung. Phải kiểm tra đích danh email đăng nhập (`lower(auth.jwt() ->> 'email')`) nằm trong bảng `public.admin_emails` (bảng này khóa chặt RLS, không cấp quyền cho `anon` và `authenticated`, chỉ quản trị viên chèn email qua SQL Editor).
2. **Bảng `public.posts` (dùng chung cho 6 mục nội dung ②–⑦):**
   - `id` (UUID PK default `gen_random_uuid()`)
   - `section` (TEXT CHECK IN `'video_cam_hung'`, `'san_pham'`, `'tuyen_sinh'`, `'video_tu_hoc'`, `'sach'`, `'hoat_dong'`)
   - `sub_category` (TEXT NOT NULL)
   - `content_type` (TEXT CHECK IN `'youtube'`, `'drive_doc'`, `'canva'`, `'image'`, `'article'`, `'book'`, `'activity'`)
   - `title` (TEXT NOT NULL, length <= 300)
   - `description` (TEXT NOT NULL, length <= 1000)
   - `body_content` (TEXT, nullable, length <= 20000)
   - `source_url` (TEXT, nullable)
   - `thumbnail_url` (TEXT, nullable)
   - `author_name` (TEXT NOT NULL DEFAULT `'Quản trị viên'`)
   - `is_published` (BOOLEAN NOT NULL DEFAULT `true`)
   - `created_at`, `updated_at` (TIMESTAMPTZ DEFAULT `now()`)
   - *RLS:* `anon` chỉ được `SELECT` dòng có `is_published = true`. `is_admin()` được toàn quyền `ALL`.
3. **Bảng `public.inbox_messages` (phục vụ Mục ①):**
   - `id` (UUID PK), `tracking_code` (TEXT UNIQUE NOT NULL), `sender_name` (TEXT DEFAULT `'Ẩn danh'`, length <= 80), `topic` (TEXT NOT NULL, length <= 100), `content` (TEXT NOT NULL, length 5..2000), `reply_content` (TEXT, nullable, length <= 5000), `status` (TEXT CHECK IN `'pending'`, `'replied'`, `'archived'` DEFAULT `'pending'`), `is_public` (BOOLEAN NOT NULL DEFAULT `false`), `created_at`, `replied_at` (TIMESTAMPTZ).
   - *RLS:* **KHÔNG** cấp quyền `SELECT/INSERT/UPDATE/DELETE` trực tiếp cho `anon`. Chỉ `is_admin()` có toàn quyền. Khách tương tác duy nhất qua 2 hàm RPC (`submit_inbox_message`, `get_inbox_message_by_code`) và View `public_qa_messages`.
4. **Bảng `public.site_settings` (chỉ 1 dòng `id = 1`):**
   - Lưu `class_name`, `hero_title`, `hero_subtitle`, `hero_image_url`, `survey_form_url`, `updated_at`.
   - *RLS:* `anon` được `SELECT`; chỉ `is_admin()` được `UPDATE`.
5. **Storage Bucket (`class-media`):**
   - Viết hướng dẫn hoặc SQL tạo bucket public `class-media` (giới hạn file <= 2 MB, chỉ nhận `image/jpeg`, `image/png`, `image/webp`); policy cho phép mọi người xem, chỉ `is_admin()` được upload/xóa.

### Luật Bảo Mật Frontend Cứng
- **Tuyệt đối KHÔNG** sử dụng `dangerouslySetInnerHTML`, `innerHTML`, hoặc `eval` (ngăn chặn XSS khi Admin đọc nội dung hộp thư ẩn danh). Luôn render văn bản thuần của React.
- **Tuyệt đối KHÔNG** hardcode URL/key trong source code; chỉ đọc từ `import.meta.env.VITE_SUPABASE_URL` và `import.meta.env.VITE_SUPABASE_ANON_KEY`. Cung cấp file `.env.example` (không chứa key thật) và đảm bảo `.gitignore` chặn `.env`, `.env.local`, `.env.*.local`, `node_modules/`, `dist/`.
- **Không** dùng `service_role` key ở bất kỳ đâu trong dự án Frontend.

---

## 6. LỘ TRÌNH THỰC HIỆN THEO PHASE (BẮT BUỘC LÀM TỪNG BƯỚC)

### Phase 0 — Kế hoạch & Thiết kế (`SPEC.md`)
- Thiết kế sơ đồ màn hình, bảng màu, cấu trúc thư mục `src/` rõ ràng và lưu vào `SPEC.md`.
- Viết hoàn chỉnh `supabase/schema.sql` (kèm hướng dẫn chỗ điền email Admin) và `supabase/seed.sql` (dữ liệu mẫu tiếng Việt cho đủ 7 mục).

### Phase 1 — Khởi tạo Nền móng
- Khởi tạo dự án Vite + React + TypeScript + Tailwind CSS.
- Cài đặt thư viện cần thiết, tạo `.gitignore`, `.env.example`, `public/_redirects`, `public/_headers`.
- Tạo `src/lib/supabase.ts`, `src/types/database.ts`, `src/utils/embed.ts` (kèm unit test hoặc hàm tự kiểm tra các định dạng link YouTube/Drive/Canva).
- Tạo workflow `.github/workflows/supabase-keepalive.yml` (cron 3 ngày/lần gọi REST API nhẹ đọc `site_settings` để tránh Supabase Free tự ngủ đông sau 7 ngày không truy cập).

### Phase 2 — Giao diện Công khai (Trang chủ + 6 Mục nội dung ②–⑦)
- Dựng Layout dùng chung (Navbar responsive, Footer, trạng thái Loading skeleton, Empty state, Error boundary thân thiện).
- Trang chủ với Banner ảnh lớp động (từ `site_settings`) + lưới 7 thẻ chuyên mục + bài mới cập nhật.
- Trang danh sách cho từng chuyên mục: lọc theo nhánh con (`sub_category`), ô tìm kiếm theo tiêu đề/mô tả.
- Modal / Trang chi tiết xem trực tiếp: phát YouTube mượt (dừng phát khi đóng modal), nhúng Google Drive `/preview` kèm nút mở tab mới, nhúng Canva, Lightbox phóng to ảnh sơ đồ tư duy, đọc bài viết sạch đẹp.

### Phase 3 — Mục ① Góc Tư Vấn & Hộp Thư Ẩn Danh
- Khu vực Khảo sát: Tự sinh mã QR sắc nét từ `site_settings.survey_form_url` + nút *"Mở Form khảo sát ngay"*.
- Form gửi ý tưởng/tư vấn ẩn danh (chống spam cooldown + honeypot), nhận mã `HT-XXXX`, nút Copy mã, lưu danh sách mã vào `localStorage`.
- Khu vực Tra cứu phản hồi bằng mã (bấm chọn từ lịch sử máy hoặc nhập tay).
- Danh sách Hỏi – Đáp công khai (đọc từ `public_qa_messages`).

### Phase 4 — Trang Quản Trị Admin (`/admin`)
- Màn hình đăng nhập `/admin/login` (Email + Password qua `supabase.auth.signInWithPassword`), tự động chuyển hướng nếu chưa đăng nhập hoặc email không thuộc Admin.
- **Tab 1 — Quản lý Nội dung:** Thêm / Sửa / Ẩn-Hiện / Xóa bài cho 6 chuyên mục; có **khung xem trước (Live Preview)** link YouTube/Drive/Canva và cảnh báo nhắc bật quyền chia sẻ công khai trên Google Drive trước khi lưu; hỗ trợ upload ảnh nén lên Supabase Storage.
- **Tab 2 — Quản lý Hộp thư tư vấn:** Lọc theo trạng thái (*Chờ trả lời / Đã trả lời / Lưu trữ*), đếm số thư chưa đọc, khung soạn phản hồi, công tắc bật/tắt *"Hiển thị công khai ở mục Hỏi–Đáp"*.
- **Tab 3 — Cài đặt Trang web:** Chỉnh sửa tên lớp, tiêu đề, ảnh bìa lớp và link Google Form khảo sát (mã QR tự cập nhật theo).

### Phase 5 — Kiểm thử, Tối ưu & Hướng dẫn Deploy
- Chạy `npx tsc --noEmit` và `npm run build` đảm bảo **0 lỗi, 0 cảnh báo nghiêm trọng**.
- Viết file `README.md` ngắn gọn bằng tiếng Việt hướng dẫn 3 bước: (1) Chạy `schema.sql` trên Supabase và thêm email Admin, (2) Điền `.env.local` chạy thử local, (3) Đẩy lên GitHub và nối Cloudflare Pages + thêm biến môi trường.

---

## 7. QUY TẮC LÀM VIỆC & BÁO CÁO CỦA AGENT
- Mỗi khi hoàn thành một Phase, **bắt buộc chạy `npm run build`** để xác nhận code biên dịch sạch sẽ.
- Nếu thiếu thông tin thật (ví dụ: email Admin thật, ảnh lớp thật, link Google Form thật), dùng giá trị placeholder rõ ràng (VD: `admin@example.com`, link mẫu) và liệt kê rõ ở cuối báo cáo những chỗ người dùng cần thay.
- Trình bày ngắn gọn những file vừa tạo/sửa và kết quả chạy lệnh kiểm chứng sau mỗi Phase.