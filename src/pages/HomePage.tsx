import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Compass,
  FolderKanban,
  GraduationCap,
  HeartHandshake,
  MessageSquareHeart,
  PlayCircle,
  Sparkles,
} from 'lucide-react';
import { EmptyState } from '../components/EmptyState';
import { PostCardSkeletonGrid } from '../components/LoadingSkeleton';
import { MediaModal } from '../components/MediaModal';
import { PostCard } from '../components/PostCard';
import { useSiteSettings } from '../hooks/useSiteSettings';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { Post, PostSection } from '../types/database';
import { SECTIONS } from '../utils/constants';
import { isSafeImageSrc } from '../utils/embed';

const SECTION_ICONS: Record<PostSection | 'tu_van', typeof Compass> = {
  tu_van: MessageSquareHeart,
  video_cam_hung: HeartHandshake,
  san_pham: FolderKanban,
  tuyen_sinh: GraduationCap,
  video_tu_hoc: PlayCircle,
  sach: BookOpen,
  hoat_dong: Sparkles,
};

export function HomePage() {
  const { settings } = useSiteSettings();
  const [recentPosts, setRecentPosts] = useState<Post[]>([]);
  const [loadingPosts, setLoadingPosts] = useState<boolean>(isSupabaseConfigured);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);

  useEffect(() => {
    let active = true;
    async function loadRecent() {
      if (!isSupabaseConfigured) {
        setLoadingPosts(false);
        return;
      }
      setLoadingPosts(true);
      setLoadError(null);
      try {
        const { data, error } = await supabase
          .from('posts')
          .select('*')
          .eq('is_published', true)
          .order('created_at', { ascending: false })
          .limit(6);

        if (!active) return;
        if (error) {
          setLoadError('Chưa tải được danh sách bài mới. Vui lòng thử lại sau.');
        } else {
          setRecentPosts((data as Post[]) ?? []);
        }
      } catch {
        if (active) setLoadError('Không thể kết nối máy chủ dữ liệu.');
      } finally {
        if (active) setLoadingPosts(false);
      }
    }
    void loadRecent();
    return () => {
      active = false;
    };
  }, []);

  const heroImage = isSafeImageSrc(settings.hero_image_url)
    ? settings.hero_image_url
    : '/images/hero-12a8.jpg';

  return (
    <div className="space-y-12 sm:space-y-16 pb-4">
      {/* Hero Banner với ảnh tập thể lớp 12A8 */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7">
        <div className="relative rounded-3xl overflow-hidden border border-slate-200 bg-slate-900 shadow-sm min-h-[380px] sm:min-h-[440px] lg:min-h-[500px] flex items-end">
          <img
            src={heroImage}
            alt={`Ảnh tập thể lớp ${settings.class_name}`}
            className="absolute inset-0 w-full h-full object-cover object-[50%_78%]"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/45 to-slate-950/10"
            aria-hidden="true"
          />

          <div className="relative z-10 w-full p-6 sm:p-10 lg:p-12">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm text-white text-xs sm:text-sm font-medium border border-white/20 mb-4">
                Tập thể lớp {settings.class_name}
              </p>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-[1.15] mb-3">
                {settings.hero_title}
              </h1>
              <p className="text-sm sm:text-base text-slate-100 leading-relaxed mb-6 max-w-xl">
                {settings.hero_subtitle}
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  to="/goc-tu-van"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-sm transition-colors"
                >
                  <MessageSquareHeart className="w-4 h-4" />
                  Gửi câu hỏi ẩn danh
                </Link>
                <a
                  href="#chuyen-muc"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/95 hover:bg-white text-slate-900 text-sm font-semibold transition-colors"
                >
                  Khám phá 7 chuyên mục
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Lưới 7 chuyên mục */}
      <section id="chuyen-muc" className="max-w-6xl mx-auto px-4 sm:px-6 scroll-mt-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              7 chuyên mục chính
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-1">
              Mở xem ngay tài liệu, video, sách hay và góc tư vấn — không cần đăng nhập.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {SECTIONS.map((section, idx) => {
            const Icon = SECTION_ICONS[section.key];
            const isPrimary = idx === 0;
            return (
              <Link
                key={section.key}
                to={section.path}
                className={`group rounded-2xl p-5 border transition-all flex flex-col ${
                  isPrimary
                    ? 'sm:col-span-2 bg-blue-700 border-blue-700 text-white hover:bg-blue-800 shadow-sm'
                    : 'bg-white border-slate-200 text-slate-900 hover:border-blue-300 hover:shadow-md'
                }`}
              >
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                      isPrimary
                        ? 'bg-white/15 text-white'
                        : `${section.accentBg} ${section.accentText}`
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <ArrowRight
                    className={`w-4 h-4 mt-1 transition-transform group-hover:translate-x-1 ${
                      isPrimary ? 'text-blue-100' : 'text-slate-400 group-hover:text-blue-700'
                    }`}
                  />
                </div>
                <h3
                  className={`text-base font-bold mb-1.5 ${
                    isPrimary ? 'text-white' : 'text-slate-900 group-hover:text-blue-700'
                  }`}
                >
                  {section.title}
                </h3>
                <p
                  className={`text-sm leading-relaxed ${
                    isPrimary ? 'text-blue-50' : 'text-slate-600'
                  }`}
                >
                  {section.description}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Mới cập nhật gần đây */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Mới cập nhật gần đây
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-1">
              Bài viết, video và tài liệu mới nhất của lớp {settings.class_name}.
            </p>
          </div>
        </div>

        {loadingPosts ? (
          <PostCardSkeletonGrid count={6} />
        ) : loadError ? (
          <EmptyState
            title="Chưa tải được dữ liệu"
            description={loadError}
          />
        ) : recentPosts.length === 0 ? (
          <EmptyState
            title="Chưa có bài đăng nào"
            description="Sau khi chạy file supabase/schema.sql và supabase/seed.sql trên Supabase (hoặc đăng bài trong /admin), nội dung mới nhất sẽ xuất hiện tại đây."
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {recentPosts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onSelect={setSelectedPost}
                showSectionBadge
              />
            ))}
          </div>
        )}
      </section>

      {selectedPost ? (
        <MediaModal post={selectedPost} onClose={() => setSelectedPost(null)} />
      ) : null}
    </div>
  );
}
