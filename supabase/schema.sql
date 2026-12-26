-- =============================================================================
-- WEB LỚP 12A8 & HƯỚNG NGHIỆP — SUPABASE DATABASE SCHEMA & SECURITY (RLS)
-- =============================================================================
-- LƯU Ý CẤU HÌNH SUPABASE:
-- Project đã TẮT "Grant API access to new tables automatically" và BẬT RLS.
-- Do đó file này khai báo rõ ràng toàn bộ GRANT / REVOKE / POLICY / EXECUTE.
--
-- HƯỚNG DẪN NHANH:
-- 1. Mở Supabase Dashboard -> SQL Editor -> dán toàn bộ file này và bấm Run.
-- 2. Thay 'admin@example.com' ở cuối file (mục ĐĂNG KÝ EMAIL ADMIN) bằng email
--    đã tạo trong Authentication -> Users của Supabase.
-- =============================================================================

-- Extension cần thiết cho UUID & hàm ngẫu nhiên an toàn
create extension if not exists pgcrypto;

-- Quyền truy cập schema public cho API roles
grant usage on schema public to anon, authenticated;

-- =============================================================================
-- 1. BẢNG DANH SÁCH ADMIN (KHÓA CHẶT — KHÔNG CẤP QUYỀN CHO anon/authenticated)
-- =============================================================================
create table if not exists public.admin_emails (
  email text primary key,
  note text,
  created_at timestamptz not null default now(),
  constraint admin_emails_lowercase_check check (email = lower(email))
);

alter table public.admin_emails enable row level security;
revoke all on table public.admin_emails from anon, authenticated;

-- Hàm kiểm tra quyền Admin đích danh theo email JWT
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_emails ae
    where lower(ae.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- Hàm cập nhật updated_at tự động
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- =============================================================================
-- 2. BẢNG NỘI DUNG CHUNG CHO 6 CHUYÊN MỤC ②–⑦ (public.posts)
-- =============================================================================
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  section text not null check (
    section in (
      'video_cam_hung',
      'san_pham',
      'tuyen_sinh',
      'video_tu_hoc',
      'sach',
      'hoat_dong'
    )
  ),
  sub_category text not null check (char_length(trim(sub_category)) between 1 and 120),
  content_type text not null check (
    content_type in (
      'youtube',
      'drive_doc',
      'canva',
      'image',
      'article',
      'book',
      'activity'
    )
  ),
  title text not null check (char_length(trim(title)) between 1 and 300),
  description text not null default '' check (char_length(description) <= 1000),
  body_content text check (body_content is null or char_length(body_content) <= 20000),
  source_url text check (
    source_url is null
    or source_url = ''
    or source_url ~* '^https://'
  ),
  thumbnail_url text check (
    thumbnail_url is null
    or thumbnail_url = ''
    or thumbnail_url ~* '^(https://|/)'
  ),
  author_name text not null default 'Quản trị viên' check (char_length(trim(author_name)) between 1 and 100),
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_posts_section_published_created
  on public.posts (section, is_published, created_at desc);

create index if not exists idx_posts_created_desc
  on public.posts (created_at desc);

drop trigger if exists trg_posts_updated_at on public.posts;
create trigger trg_posts_updated_at
  before update on public.posts
  for each row execute function public.set_updated_at();

alter table public.posts enable row level security;

revoke all on table public.posts from anon, authenticated;
grant select on table public.posts to anon, authenticated;
grant insert, update, delete on table public.posts to authenticated;

drop policy if exists posts_public_read on public.posts;
create policy posts_public_read
  on public.posts
  for select
  to anon, authenticated
  using (is_published = true or public.is_admin());

drop policy if exists posts_admin_all on public.posts;
create policy posts_admin_all
  on public.posts
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- =============================================================================
-- 3. BẢNG HỘP THƯ Ý TƯỞNG / GÓC TƯ VẤN ẨN DANH (public.inbox_messages)
-- =============================================================================
create table if not exists public.inbox_messages (
  id uuid primary key default gen_random_uuid(),
  tracking_code text not null unique check (tracking_code ~ '^HT-[A-Z2-9]{4,6}$'),
  sender_name text not null default 'Ẩn danh' check (char_length(trim(sender_name)) between 1 and 80),
  topic text not null check (char_length(trim(topic)) between 1 and 100),
  content text not null check (char_length(trim(content)) between 5 and 2000),
  reply_content text check (reply_content is null or char_length(reply_content) <= 5000),
  status text not null default 'pending' check (status in ('pending', 'replied', 'archived')),
  is_public boolean not null default false,
  created_at timestamptz not null default now(),
  replied_at timestamptz
);

create index if not exists idx_inbox_status_created
  on public.inbox_messages (status, created_at desc);

create index if not exists idx_inbox_public_replied
  on public.inbox_messages (is_public, status, replied_at desc)
  where is_public = true and status = 'replied';

alter table public.inbox_messages enable row level security;

-- KHÔNG cấp quyền trực tiếp cho anon! Chỉ Admin mới truy cập trực tiếp bảng.
revoke all on table public.inbox_messages from anon, authenticated;
grant select, insert, update, delete on table public.inbox_messages to authenticated;

drop policy if exists inbox_admin_all on public.inbox_messages;
create policy inbox_admin_all
  on public.inbox_messages
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Hàm sinh mã tra cứu ngẫu nhiên dễ đọc (loại bỏ O/0/I/1)
create or replace function public.generate_tracking_code()
returns text
language plpgsql
as $$
declare
  v_alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  v_code text := 'HT-';
  v_bytes bytea := gen_random_bytes(5);
  v_idx int;
  i int;
begin
  for i in 0..4 loop
    v_idx := (get_byte(v_bytes, i) % length(v_alphabet)) + 1;
    v_code := v_code || substr(v_alphabet, v_idx, 1);
  end loop;
  return v_code;
end;
$$;

revoke all on function public.generate_tracking_code() from public, anon, authenticated;

-- RPC 1: Gửi thư ẩn danh (chỉ trả về tracking_code duy nhất)
create or replace function public.submit_inbox_message(
  p_sender_name text,
  p_topic text,
  p_content text
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_sender text := coalesce(nullif(trim(p_sender_name), ''), 'Ẩn danh');
  v_topic text := trim(coalesce(p_topic, ''));
  v_content text := trim(coalesce(p_content, ''));
  v_code text;
  v_attempts int := 0;
begin
  if char_length(v_sender) > 80 then
    v_sender := left(v_sender, 80);
  end if;

  if char_length(v_topic) < 1 or char_length(v_topic) > 100 then
    raise exception 'Chủ đề không hợp lệ (1–100 ký tự).';
  end if;

  if char_length(v_content) < 5 or char_length(v_content) > 2000 then
    raise exception 'Nội dung cần từ 5 đến 2.000 ký tự.';
  end if;

  loop
    v_attempts := v_attempts + 1;
    v_code := public.generate_tracking_code();
    begin
      insert into public.inbox_messages (tracking_code, sender_name, topic, content, status, is_public)
      values (v_code, v_sender, v_topic, v_content, 'pending', false);
      return v_code;
    exception when unique_violation then
      if v_attempts >= 10 then
        raise exception 'Không thể tạo mã tra cứu lúc này, vui lòng thử lại.';
      end if;
    end;
  end loop;
end;
$$;

revoke all on function public.submit_inbox_message(text, text, text) from public;
grant execute on function public.submit_inbox_message(text, text, text) to anon, authenticated;

-- RPC 2: Tra cứu 1 bản ghi duy nhất theo mã (không phân biệt hoa/thường)
create or replace function public.get_inbox_message_by_code(p_code text)
returns table (
  tracking_code text,
  sender_name text,
  topic text,
  content text,
  reply_content text,
  status text,
  is_public boolean,
  created_at timestamptz,
  replied_at timestamptz
)
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_clean text := upper(trim(coalesce(p_code, '')));
begin
  if v_clean = '' or char_length(v_clean) > 16 then
    return;
  end if;

  return query
  select
    m.tracking_code,
    m.sender_name,
    m.topic,
    m.content,
    m.reply_content,
    m.status,
    m.is_public,
    m.created_at,
    m.replied_at
  from public.inbox_messages m
  where upper(m.tracking_code) = v_clean
  limit 1;
end;
$$;

revoke all on function public.get_inbox_message_by_code(text) from public;
grant execute on function public.get_inbox_message_by_code(text) to anon, authenticated;

-- VIEW công khai Hỏi–Đáp (TUYỆT ĐỐI KHÔNG chứa tracking_code)
create or replace view public.public_qa_messages as
select
  id,
  sender_name,
  topic,
  content,
  reply_content,
  created_at,
  replied_at
from public.inbox_messages
where is_public = true
  and status = 'replied'
  and reply_content is not null
order by coalesce(replied_at, created_at) desc;

revoke all on public.public_qa_messages from anon, authenticated;
grant select on public.public_qa_messages to anon, authenticated;

-- =============================================================================
-- 4. BẢNG CÀI ĐẶT TRANG WEB (chỉ 1 dòng id = 1)
-- =============================================================================
create table if not exists public.site_settings (
  id int primary key default 1 check (id = 1),
  class_name text not null default '12A8' check (char_length(trim(class_name)) between 1 and 80),
  hero_title text not null default 'Lớp 12A8 — Góc học tập & Hướng nghiệp',
  hero_subtitle text not null default 'Nơi lưu giữ tài liệu, bài giảng, sản phẩm sáng tạo và lắng nghe mọi chia sẻ ẩn danh của tập thể 12A8.',
  hero_image_url text not null default '/images/hero-12a8.jpg',
  survey_form_url text not null default 'https://docs.google.com/forms/',
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_site_settings_updated_at on public.site_settings;
create trigger trg_site_settings_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();

alter table public.site_settings enable row level security;

revoke all on table public.site_settings from anon, authenticated;
grant select on table public.site_settings to anon, authenticated;
grant insert, update on table public.site_settings to authenticated;

drop policy if exists site_settings_public_read on public.site_settings;
create policy site_settings_public_read
  on public.site_settings
  for select
  to anon, authenticated
  using (true);

drop policy if exists site_settings_admin_insert on public.site_settings;
create policy site_settings_admin_insert
  on public.site_settings
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists site_settings_admin_update on public.site_settings;
create policy site_settings_admin_update
  on public.site_settings
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

insert into public.site_settings (id, class_name, hero_title, hero_subtitle, hero_image_url, survey_form_url)
values (
  1,
  '12A8',
  'Lớp 12A8 — Góc học tập & Hướng nghiệp',
  'Nơi lưu giữ tài liệu, bài giảng, sản phẩm sáng tạo và lắng nghe mọi chia sẻ ẩn danh của tập thể 12A8.',
  '/images/hero-12a8.jpg',
  'https://docs.google.com/forms/'
)
on conflict (id) do nothing;

-- =============================================================================
-- 5. STORAGE BUCKET (class-media) — giới hạn 2 MB, chỉ ảnh JPG/PNG/WebP
-- =============================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'class-media',
  'class-media',
  true,
  2097152,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  public = true,
  file_size_limit = 2097152,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

drop policy if exists "class_media_public_read" on storage.objects;
create policy "class_media_public_read"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'class-media');

drop policy if exists "class_media_admin_insert" on storage.objects;
create policy "class_media_admin_insert"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'class-media' and public.is_admin());

drop policy if exists "class_media_admin_update" on storage.objects;
create policy "class_media_admin_update"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'class-media' and public.is_admin())
  with check (bucket_id = 'class-media' and public.is_admin());

drop policy if exists "class_media_admin_delete" on storage.objects;
create policy "class_media_admin_delete"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'class-media' and public.is_admin());

-- =============================================================================
-- 6. ĐĂNG KÝ EMAIL ADMIN (THAY BẰNG EMAIL THẬT CỦA BẠN)
-- =============================================================================
-- Sau khi tạo tài khoản trong Supabase Authentication -> Users, thay email dưới đây:
insert into public.admin_emails (email, note)
values ('yen@gmail.com', 'Tài khoản quản trị chính — cô Yến')
on conflict (email) do nothing;
