import { BookOpen, Calendar, FileText, Image as ImageIcon, PlayCircle, Sparkles } from 'lucide-react';
import type { Post } from '../types/database';
import { formatDateVi, getSectionByKey } from '../utils/constants';
import { isSafeImageSrc, parseEmbedUrl } from '../utils/embed';

interface PostCardProps {
  post: Post;
  onSelect: (post: Post) => void;
  showSectionBadge?: boolean;
}

export function PostCard({ post, onSelect, showSectionBadge = false }: PostCardProps) {
  const section = getSectionByKey(post.section);
  const embed = parseEmbedUrl(post.source_url);
  const coverUrl =
    (isSafeImageSrc(post.thumbnail_url) ? post.thumbnail_url : null) ?? embed.thumbnailUrl;

  const Icon =
    post.content_type === 'youtube'
      ? PlayCircle
      : post.content_type === 'book'
        ? BookOpen
        : post.content_type === 'image'
          ? ImageIcon
          : post.content_type === 'activity'
            ? Sparkles
            : FileText;

  return (
    <button
      type="button"
      onClick={() => onSelect(post)}
      className="group text-left bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col h-full hover:border-blue-300 hover:shadow-md transition-all cursor-pointer"
    >
      <div className="relative aspect-video w-full bg-slate-100 overflow-hidden">
        {coverUrl ? (
          <img
            src={coverUrl}
            alt={post.title}
            loading="lazy"
            className={`w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300 ${
              coverUrl === '/images/hero-12a8.jpg' ? 'object-[50%_75%]' : 'object-center'
            }`}
          />
        ) : (
          <div className={`w-full h-full flex flex-col items-center justify-center gap-2 ${section.accentBg} ${section.accentText}`}>
            <Icon className="w-9 h-9 opacity-80" />
            <span className="text-xs font-medium opacity-80">{post.sub_category}</span>
          </div>
        )}
        {post.content_type === 'youtube' ? (
          <span className="absolute inset-0 flex items-center justify-center bg-slate-950/15 group-hover:bg-slate-950/25 transition-colors">
            <span className="w-12 h-12 rounded-full bg-white/95 text-blue-700 flex items-center justify-center shadow">
              <PlayCircle className="w-7 h-7" />
            </span>
          </span>
        ) : null}
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <div className="flex flex-wrap items-center gap-2 mb-2.5">
          {showSectionBadge ? (
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${section.accentBg} ${section.accentText}`}
            >
              {section.shortTitle}
            </span>
          ) : null}
          <span className="text-xs font-medium text-slate-500">{post.sub_category}</span>
        </div>

        <h3 className="text-base font-bold text-slate-900 leading-snug mb-2 line-clamp-2 group-hover:text-blue-700 transition-colors">
          {post.title}
        </h3>

        {post.description ? (
          <p className="text-sm text-slate-600 leading-relaxed line-clamp-2 mb-4">
            {post.description}
          </p>
        ) : null}

        <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <span className="truncate pr-2">{post.author_name}</span>
          <span className="inline-flex items-center gap-1 shrink-0">
            <Calendar className="w-3.5 h-3.5" />
            {formatDateVi(post.created_at)}
          </span>
        </div>
      </div>
    </button>
  );
}
