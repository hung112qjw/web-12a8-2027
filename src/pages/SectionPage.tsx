import { useEffect, useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { EmptyState } from '../components/EmptyState';
import { PostCardSkeletonGrid } from '../components/LoadingSkeleton';
import { MediaModal } from '../components/MediaModal';
import { PostCard } from '../components/PostCard';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { Post, PostSection } from '../types/database';
import { getSectionByKey } from '../utils/constants';

interface SectionPageProps {
  sectionKey: PostSection;
}

export function SectionPage({ sectionKey }: SectionPageProps) {
  const meta = getSectionByKey(sectionKey);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);
  const [error, setError] = useState<string | null>(null);
  const [activeSubCategory, setActiveSubCategory] = useState<string>('Tất cả');
  const [query, setQuery] = useState<string>('');
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);

  useEffect(() => {
    setActiveSubCategory('Tất cả');
    setQuery('');
    setSelectedPost(null);

    let active = true;
    async function loadPosts() {
      if (!isSupabaseConfigured) {
        setLoading(false);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const { data, error: dbError } = await supabase
          .from('posts')
          .select('*')
          .eq('section', sectionKey)
          .eq('is_published', true)
          .order('created_at', { ascending: false });

        if (!active) return;
        if (dbError) {
          setError('Không thể tải nội dung chuyên mục này. Vui lòng thử lại sau.');
        } else {
          setPosts((data as Post[]) ?? []);
        }
      } catch {
        if (active) setError('Không thể kết nối máy chủ dữ liệu.');
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadPosts();
    return () => {
      active = false;
    };
  }, [sectionKey]);

  const categories = useMemo(() => {
    const merged = new Set<string>(meta.subCategories);
    posts.forEach((p) => {
      if (p.sub_category.trim()) merged.add(p.sub_category.trim());
    });
    return ['Tất cả', ...Array.from(merged)];
  }, [meta.subCategories, posts]);

  const filteredPosts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((post) => {
      const matchCat =
        activeSubCategory === 'Tất cả' || post.sub_category === activeSubCategory;
      if (!matchCat) return false;
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.description.toLowerCase().includes(q) ||
        post.author_name.toLowerCase().includes(q)
      );
    });
  }, [posts, activeSubCategory, query]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
      {/* Header */}
      <div className="mb-8">
        <span
          className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold mb-3 ${meta.accentBg} ${meta.accentText}`}
        >
          Chuyên mục lớp 12A8
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-2">
          {meta.title}
        </h1>
        <p className="text-base text-slate-600 max-w-2xl leading-relaxed">
          {meta.description}
        </p>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div className="flex flex-wrap items-center gap-2">
          {categories.map((cat) => {
            const active = activeSubCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveSubCategory(cat)}
                className={`px-3.5 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-blue-700 text-white shadow-sm'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-72 shrink-0">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm theo tiêu đề, mô tả..."
            aria-label="Tìm kiếm nội dung"
            className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Xóa từ khóa"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          ) : null}
        </div>
      </div>

      {/* Content Grid */}
      {loading ? (
        <PostCardSkeletonGrid count={6} />
      ) : error ? (
        <EmptyState title="Không tải được nội dung" description={error} />
      ) : filteredPosts.length === 0 ? (
        <EmptyState
          title="Chưa có mục phù hợp"
          description={
            posts.length === 0
              ? 'Chuyên mục này hiện chưa có bài đăng. Quản trị viên có thể thêm bài mới trong trang /admin.'
              : 'Thử đổi bộ lọc nhánh con hoặc xóa từ khóa tìm kiếm.'
          }
          action={
            posts.length > 0 ? (
              <button
                type="button"
                onClick={() => {
                  setActiveSubCategory('Tất cả');
                  setQuery('');
                }}
                className="px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 cursor-pointer"
              >
                Xem tất cả ({posts.length})
              </button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPosts.map((post) => (
            <PostCard key={post.id} post={post} onSelect={setSelectedPost} />
          ))}
        </div>
      )}

      {selectedPost ? (
        <MediaModal post={selectedPost} onClose={() => setSelectedPost(null)} />
      ) : null}
    </div>
  );
}
