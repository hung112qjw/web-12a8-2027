-- =============================================================================
-- DỮ LIỆU MẪU TIẾNG VIỆT CHO WEB LỚP 12A8 (supabase/seed.sql)
-- =============================================================================
-- Chạy sau supabase/schema.sql. Các link YouTube/Drive/Canva bên dưới là dữ liệu
-- mẫu để kiểm tra giao diện — Admin có thể sửa hoặc xóa trực tiếp tại /admin.
-- =============================================================================

insert into public.posts (
  section,
  sub_category,
  content_type,
  title,
  description,
  body_content,
  source_url,
  thumbnail_url,
  author_name,
  is_published
) values
-- ② Video truyền cảm hứng
(
  'video_cam_hung',
  'Video ngắn về cha mẹ',
  'youtube',
  'Lời cảm ơn chưa kịp nói gửi cha mẹ năm lớp 12',
  'Một đoạn phim ngắn nhắc chúng ta trân trọng sự hy sinh thầm lặng của gia đình trong chặng nước rút cuối cấp.',
  null,
  'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
  null,
  'Ban cán sự 12A8',
  true
),
(
  'video_cam_hung',
  'Câu chuyện truyền cảm hứng',
  'youtube',
  'Bí quyết giữ bình tĩnh và động lực ôn thi suốt học kỳ II',
  'Chia sẻ thực tế về cách chia nhỏ mục tiêu, nghỉ ngơi đúng nhịp và không so sánh bản thân với người khác.',
  null,
  'https://youtu.be/YE7VzlLtp-4',
  null,
  'GVCN 12A8',
  true
),

-- ③ Sản phẩm HS theo chủ đề
(
  'san_pham',
  'PowerPoint / Canva',
  'canva',
  'Slide thuyết trình nhóm 1: Định hướng nghề nghiệp kỷ nguyên số',
  'Sản phẩm minh họa do nhóm 1 lớp 12A8 thiết kế trên Canva phục vụ tiết Hoạt động trải nghiệm.',
  null,
  'https://www.canva.com/',
  null,
  'Nhóm 1 — 12A8',
  true
),
(
  'san_pham',
  'Ảnh sơ đồ tư duy',
  'image',
  'Sơ đồ tư duy tổng hợp: Phương pháp học chủ động',
  'Bản tổng hợp mẫu trình bày rõ ràng các bước lập kế hoạch tuần. Bấm vào ảnh để phóng to xem chi tiết.',
  null,
  null,
  '/images/hero-12a8.jpg',
  'Nhóm 2 — 12A8',
  true
),

-- ④ Đại học & Tuyển sinh
(
  'tuyen_sinh',
  'Bài viết về tuyển sinh',
  'article',
  'Cẩm nang chuẩn bị hồ sơ xét tuyển Đại học cần lưu ý sớm',
  'Tóm tắt 5 mốc thời gian quan trọng và các giấy tờ học sinh 12A8 nên rà soát ngay từ học kỳ này.',
  E'Năm học lớp 12 trôi qua rất nhanh. Để tránh cập rập vào giai đoạn cao điểm, cả lớp nên chủ động chuẩn bị trước 5 nhóm việc sau:\n\n1. Xác định nhóm ngành yêu thích: Ghi ra 2–3 lĩnh vực phù hợp với điểm mạnh và điều kiện gia đình, sau đó đối chiếu tổ hợp môn xét tuyển.\n2. Rà soát chứng chỉ ngoại ngữ / giải thưởng: Kiểm tra thời hạn hiệu lực của chứng chỉ tiếng Anh hoặc giấy khen HSG trước khi mở cổng đăng ký.\n3. Theo dõi đề án tuyển sinh chính thức: Chỉ lấy thông tin từ website trường đại học hoặc Bộ GD&ĐT, không dựa vào tin truyền miệng.\n4. Chuẩn bị bản scan giấy tờ: Căn cước công dân, học bạ các kỳ và ảnh thẻ nền trắng lưu gọn trong một thư mục Drive cá nhân.\n5. Đặt câu hỏi khi băn khoăn: Nếu chưa rõ phương thức nào, cứ gửi ẩn danh vào Góc tư vấn của lớp để thầy cô hỗ trợ giải đáp.',
  null,
  null,
  'Ban hướng nghiệp 12A8',
  true
),
(
  'tuyen_sinh',
  'Thông tin các trường ĐH',
  'article',
  'Cách so sánh 2 trường Đại học cùng ngành đào tạo',
  'Khung tiêu chí thực tế gồm học phí, chương trình thực hành, vị trí địa lý và đầu ra việc làm.',
  E'Khi phân vân giữa hai trường có cùng tên ngành, đừng chỉ nhìn vào điểm chuẩn năm ngoái. Hãy thử lập bảng so sánh theo 4 tiêu chí:\n\n- Chương trình học: Trường thiên về nghiên cứu hàn lâm hay thực hành doanh nghiệp?\n- Học phí & học bổng: Dự trù chi phí sinh hoạt trọn 4 năm và chính sách hỗ trợ sinh viên.\n- Môi trường học tập: CLB chuyên môn, cơ hội trao đổi và mạng lưới cựu sinh viên.\n- Khoảng cách & sức khỏe: Điều kiện đi lại, ký túc xá hoặc chi phí thuê trọ.',
  null,
  null,
  'GVCN 12A8',
  true
),

-- ⑤ Video tự học
(
  'video_tu_hoc',
  'Toán học',
  'youtube',
  'Ôn tập chuyên đề: Ứng dụng đạo hàm giải bài toán thực tế (Bài mẫu)',
  'Video bài giảng mẫu phục vụ tự học tại nhà. Giáo viên có thể thay bằng link YouTube Không công khai (Unlisted).',
  null,
  'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
  null,
  'Thầy/Cô bộ môn Toán',
  true
),
(
  'video_tu_hoc',
  'Ngữ văn',
  'youtube',
  'Kỹ năng lập dàn ý nhanh cho bài nghị luận xã hội (Bài mẫu)',
  'Gợi ý cấu trúc mạch lạc, dẫn chứng tự nhiên giúp tiết kiệm thời gian khi làm bài thi.',
  null,
  'https://youtu.be/YE7VzlLtp-4',
  null,
  'Thầy/Cô bộ môn Ngữ văn',
  true
),

-- ⑥ Sách truyền cảm hứng
(
  'sach',
  'Sách kỹ năng',
  'book',
  'Kỹ năng tự học và quản lý thời gian cho học sinh cuối cấp (Bản mẫu)',
  'Tài liệu PDF mẫu — Admin hãy thay bằng link Google Drive đã bật quyền "Bất kỳ ai có đường liên kết đều xem được".',
  'Cuốn tài liệu gợi ý các phương pháp ghi chép Cornell, chu kỳ tập trung Pomodoro và cách cân bằng giữa việc học với nghỉ ngơi lành mạnh.',
  'https://drive.google.com/',
  null,
  'Thư viện 12A8',
  true
),
(
  'sach',
  'Tuổi trẻ & Định hướng',
  'book',
  'Hiểu mình để chọn đúng nghề (Bản mẫu)',
  'Tài liệu định hướng nhẹ nhàng giúp học sinh tự đánh giá sở thích, năng lực và giá trị bản thân.',
  'Dành cho các bạn đang băn khoăn chưa biết bắt đầu tìm hiểu ngành nghề từ đâu trong năm học lớp 12.',
  'https://drive.google.com/',
  null,
  'Thư viện 12A8',
  true
),

-- ⑦ Góc hoạt động của lớp
(
  'hoat_dong',
  'Sự kiện trường lớp',
  'activity',
  'Khoảnh khắc tri ân "Thanh Xuân Có Cô" của tập thể 12A8',
  'Cả lớp quây quần trên sân khấu trường, trao tặng những lẵng quà và lời chúc chân thành gửi đến cô giáo chủ nhiệm.',
  E'Một buổi sáng thật nhiều tiếng cười và kỷ niệm đáng nhớ của tập thể 12A8.\n\nTừng món quà nhỏ được các bạn chuẩn bị tỉ mỉ, tấm bảng "Thanh Xuân Có Cô" là lời cảm ơn mộc mạc gửi đến người luôn đồng hành, nhắc nhở và động viên cả lớp suốt quãng đường THPT.\n\nMong rằng sau này mỗi người một ngả đường, khi nhìn lại bức ảnh này ai cũng mỉm cười nhớ về sân trường thân quen và những ngày tháng rực rỡ cùng 12A8.',
  'https://drive.google.com/',
  '/images/hero-12a8.jpg',
  'Ban truyền thông 12A8',
  true
);

-- Dữ liệu mẫu cho Hỏi – Đáp công khai (Mục ①)
insert into public.inbox_messages (
  tracking_code,
  sender_name,
  topic,
  content,
  reply_content,
  status,
  is_public,
  replied_at
) values
(
  'HT-DEMOA',
  'Ẩn danh',
  'Áp lực học tập',
  'Em hay bị lo lắng trước các bài kiểm tra định kỳ và khó ngủ vào buổi tối. Cô có lời khuyên nào không ạ?',
  'Cảm ơn em đã chia sẻ thật lòng. Trước kỳ kiểm tra, em thử chốt giờ nghỉ học trước 22h30, viết ra 3 ý quan trọng nhất cần nhớ thay vì đọc dàn trải cả quyển vở. Khi thấy căng thẳng, hít thở chậm 4–7–8 vài lần sẽ giúp đầu óc dịu lại. Nếu vẫn áp lực nhiều, em cứ nhắn riêng hoặc ghé gặp cô bất cứ lúc nào nhé.',
  'replied',
  true,
  now()
),
(
  'HT-DEMOB',
  'Một bạn trong lớp',
  'Hướng nghiệp',
  'Nếu em chưa chắc chắn 100% mình hợp ngành nào thì có nên đăng ký sớm không ạ?',
  'Không cần phải chắc chắn 100% mới bắt đầu tìm hiểu đâu em. Em hãy chọn trước 2–3 ngành gần với thế mạnh hiện tại, tìm đọc chương trình học năm nhất và nói chuyện với anh chị khóa trên. Quá trình tìm hiểu đó sẽ giúp em sáng rõ dần trước thời điểm chốt nguyện vọng.',
  'replied',
  true,
  now()
)
on conflict (tracking_code) do nothing;
