import type { ContentType, PostSection, SiteSettings } from '../types/database';

export interface SectionMeta {
  key: PostSection | 'tu_van';
  path: string;
  title: string;
  shortTitle: string;
  description: string;
  subCategories: string[];
  allowedContentTypes: ContentType[];
  defaultContentType: ContentType;
  accentBg: string;
  accentText: string;
  accentBorder: string;
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  id: 1,
  class_name: '12A8',
  hero_title: 'Lớp 12A8 — Góc học tập & Hướng nghiệp',
  hero_subtitle:
    'Nơi lưu giữ tài liệu, bài giảng, sản phẩm sáng tạo và lắng nghe mọi chia sẻ ẩn danh của tập thể 12A8.',
  hero_image_url: '/images/hero-12a8.jpg',
  survey_form_url: 'https://docs.google.com/forms/',
  updated_at: new Date().toISOString(),
};

export const SECTIONS: SectionMeta[] = [
  {
    key: 'tu_van',
    path: '/goc-tu-van',
    title: 'Góc tư vấn',
    shortTitle: 'Góc tư vấn',
    description: 'Mã QR khảo sát, hộp thư ẩn danh và hỏi – đáp công khai.',
    subCategories: ['Mã QR khảo sát', 'Hộp thư ẩn danh', 'Hỏi–Đáp công khai'],
    allowedContentTypes: [],
    defaultContentType: 'article',
    accentBg: 'bg-blue-50',
    accentText: 'text-blue-700',
    accentBorder: 'border-blue-100',
  },
  {
    key: 'video_cam_hung',
    path: '/video-cam-hung',
    title: 'Video truyền cảm hứng',
    shortTitle: 'Video cảm hứng',
    description: 'Video ngắn về cha mẹ và những câu chuyện tiếp thêm động lực.',
    subCategories: ['Video ngắn về cha mẹ', 'Câu chuyện truyền cảm hứng'],
    allowedContentTypes: ['youtube'],
    defaultContentType: 'youtube',
    accentBg: 'bg-rose-50',
    accentText: 'text-rose-700',
    accentBorder: 'border-rose-100',
  },
  {
    key: 'san_pham',
    path: '/san-pham',
    title: 'Sản phẩm HS theo chủ đề',
    shortTitle: 'Sản phẩm HS',
    description: 'Bài thuyết trình PowerPoint/Canva và sơ đồ tư duy của 12A8.',
    subCategories: ['PowerPoint / Canva', 'Ảnh sơ đồ tư duy'],
    allowedContentTypes: ['canva', 'drive_doc', 'image'],
    defaultContentType: 'canva',
    accentBg: 'bg-amber-50',
    accentText: 'text-amber-700',
    accentBorder: 'border-amber-100',
  },
  {
    key: 'tuyen_sinh',
    path: '/tuyen-sinh',
    title: 'Đại học & Tuyển sinh',
    shortTitle: 'Tuyển sinh',
    description: 'Mốc thời gian, bài viết tuyển sinh và thông tin các trường ĐH.',
    subCategories: ['Bài viết về tuyển sinh', 'Thông tin các trường ĐH'],
    allowedContentTypes: ['article', 'drive_doc'],
    defaultContentType: 'article',
    accentBg: 'bg-emerald-50',
    accentText: 'text-emerald-700',
    accentBorder: 'border-emerald-100',
  },
  {
    key: 'video_tu_hoc',
    path: '/video-tu-hoc',
    title: 'Video tự học',
    shortTitle: 'Video tự học',
    description: 'Video bài giảng của thầy cô, dễ lọc theo môn và chuyên đề.',
    subCategories: ['Toán học', 'Ngữ văn', 'Tiếng Anh', 'Khoa học tự nhiên', 'Khoa học xã hội'],
    allowedContentTypes: ['youtube'],
    defaultContentType: 'youtube',
    accentBg: 'bg-sky-50',
    accentText: 'text-sky-700',
    accentBorder: 'border-sky-100',
  },
  {
    key: 'sach',
    path: '/sach',
    title: 'Sách truyền cảm hứng',
    shortTitle: 'Sách hay',
    description: 'Sách kỹ năng, tuổi trẻ và định hướng đọc trực tiếp từ Drive.',
    subCategories: ['Sách kỹ năng', 'Tuổi trẻ & Định hướng'],
    allowedContentTypes: ['book', 'drive_doc'],
    defaultContentType: 'book',
    accentBg: 'bg-teal-50',
    accentText: 'text-teal-700',
    accentBorder: 'border-teal-100',
  },
  {
    key: 'hoat_dong',
    path: '/hoat-dong',
    title: 'Góc hoạt động của lớp',
    shortTitle: 'Hoạt động lớp',
    description: 'Sự kiện trường lớp, ngoại khóa và kỷ niệm đáng nhớ của 12A8.',
    subCategories: ['Sự kiện trường lớp', 'Ngoại khóa', 'Kỷ niệm'],
    allowedContentTypes: ['activity', 'article', 'image'],
    defaultContentType: 'activity',
    accentBg: 'bg-orange-50',
    accentText: 'text-orange-700',
    accentBorder: 'border-orange-100',
  },
];

export const CONTENT_SECTIONS = SECTIONS.filter(
  (section): section is SectionMeta & { key: PostSection } => section.key !== 'tu_van'
);

export function getSectionByKey(key: PostSection | 'tu_van'): SectionMeta {
  return SECTIONS.find((s) => s.key === key) ?? SECTIONS[0];
}

export const CONTENT_TYPE_LABELS: Record<ContentType, string> = {
  youtube: 'Video YouTube',
  drive_doc: 'Tài liệu Google Drive',
  canva: 'Thiết kế Canva',
  image: 'Hình ảnh / Sơ đồ tư duy',
  article: 'Bài viết',
  book: 'Sách PDF (Google Drive)',
  activity: 'Hoạt động / Kỷ niệm',
};

export const INBOX_TOPICS = [
  'Áp lực học tập',
  'Hướng nghiệp & chọn ngành',
  'Tình bạn & tập thể lớp',
  'Gia đình & chia sẻ cá nhân',
  'Góp ý hoạt động lớp 12A8',
  'Khác',
];

export const INBOX_COOLDOWN_MS = 30_000;
export const INBOX_HISTORY_KEY = 'lop12a8_inbox_codes_v1';
export const INBOX_LAST_SUBMIT_KEY = 'lop12a8_inbox_last_submit_v1';

export function formatDateVi(isoDate: string | null | undefined): string {
  if (!isoDate) return '';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date);
}
