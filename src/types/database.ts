export type PostSection =
  | 'video_cam_hung'
  | 'san_pham'
  | 'tuyen_sinh'
  | 'video_tu_hoc'
  | 'sach'
  | 'hoat_dong';

export type ContentType =
  | 'youtube'
  | 'drive_doc'
  | 'canva'
  | 'image'
  | 'article'
  | 'book'
  | 'activity';

export type InboxStatus = 'pending' | 'replied' | 'archived';

export interface Post {
  id: string;
  section: PostSection;
  sub_category: string;
  content_type: ContentType;
  title: string;
  description: string;
  body_content: string | null;
  source_url: string | null;
  thumbnail_url: string | null;
  author_name: string;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface PostInsert {
  section: PostSection;
  sub_category: string;
  content_type: ContentType;
  title: string;
  description: string;
  body_content?: string | null;
  source_url?: string | null;
  thumbnail_url?: string | null;
  author_name?: string;
  is_published?: boolean;
}

export interface InboxMessage {
  id: string;
  tracking_code: string;
  sender_name: string;
  topic: string;
  content: string;
  reply_content: string | null;
  status: InboxStatus;
  is_public: boolean;
  created_at: string;
  replied_at: string | null;
}

export interface InboxLookupResult {
  tracking_code: string;
  sender_name: string;
  topic: string;
  content: string;
  reply_content: string | null;
  status: InboxStatus;
  is_public: boolean;
  created_at: string;
  replied_at: string | null;
}

export interface PublicQaMessage {
  id: string;
  sender_name: string;
  topic: string;
  content: string;
  reply_content: string;
  created_at: string;
  replied_at: string | null;
}

export interface SiteSettings {
  id: number;
  class_name: string;
  hero_title: string;
  hero_subtitle: string;
  hero_image_url: string;
  survey_form_url: string;
  updated_at: string;
}
