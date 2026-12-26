import { useEffect, useState } from 'react';
import { Calendar, ExternalLink, Maximize2, User, X } from 'lucide-react';
import type { Post } from '../types/database';
import { formatDateVi, getSectionByKey } from '../utils/constants';
import { isSafeImageSrc, parseEmbedUrl } from '../utils/embed';
import { Lightbox } from './Lightbox';

interface MediaModalProps {
  post: Post;
  onClose: () => void;
}

export function MediaModal({ post, onClose }: MediaModalProps) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const section = getSectionByKey(post.section);
  const embed = parseEmbedUrl(post.source_url);
  const safeImage = isSafeImageSrc(post.thumbnail_url) ? post.thumbnail_url : null;

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if (event.key === 'Escape' && !lightboxOpen) onClose();
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [onClose, lightboxOpen]);

  const showIframe =
    embed.embedUrl &&
    (post.content_type === 'youtube' ||
      post.content_type === 'drive_doc' ||
      post.content_type === 'canva' ||
      post.content_type === 'book');

  return (
    <>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="media-modal-title"
        className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
        onClick={onClose}
      >
        <div
          className="relative w-full max-w-4xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[92vh] flex flex-col"
          onClick={(event) => event.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-4 px-5 sm:px-6 py-4 border-b border-slate-200 shrink-0">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${section.accentBg} ${section.accentText}`}
                >
                  {section.shortTitle}
                </span>
                <span className="text-xs text-slate-500">{post.sub_category}</span>
              </div>
              <h2
                id="media-modal-title"
                className="text-lg sm:text-xl font-bold text-slate-900 leading-snug"
              >
                {post.title}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng"
              className="w-9 h-9 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 flex items-center justify-center shrink-0 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="overflow-y-auto p-5 sm:p-6 space-y-5">
            {showIframe && embed.embedUrl ? (
              <div className="space-y-3">
                <div
                  className={`w-full rounded-xl overflow-hidden bg-slate-900 border border-slate-200 ${
                    embed.kind === 'drive' ? 'h-[62vh] min-h-[380px]' : 'aspect-video'
                  }`}
                >
                  <iframe
                    src={embed.embedUrl}
                    title={post.title}
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="strict-origin-when-cross-origin"
                  />
                </div>
                {embed.openUrl ? (
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                    <span>
                      {embed.kind === 'drive'
                        ? 'Nếu không xem được trên Safari iPhone/iPad, hãy mở trực tiếp ở tab mới.'
                        : 'Bạn có thể mở nguồn gốc ở tab mới để xem toàn màn hình.'}
                    </span>
                    <a
                      href={embed.openUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-medium transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      {embed.kind === 'drive' ? 'Mở ở tab mới / Tải về' : 'Mở ở tab mới'}
                    </a>
                  </div>
                ) : null}
              </div>
            ) : null}

            {/* Ảnh nổi bật (cho sơ đồ tư duy, hoạt động, sách) */}
            {safeImage && !showIframe ? (
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  className="group relative block w-full rounded-xl overflow-hidden border border-slate-200 bg-slate-100 cursor-zoom-in"
                >
                  <img
                    src={safeImage}
                    alt={post.title}
                    className="w-full max-h-[58vh] object-contain mx-auto"
                  />
                  <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900/75 text-white text-xs font-medium opacity-90 group-hover:opacity-100 transition-opacity">
                    <Maximize2 className="w-3.5 h-3.5" />
                    Phóng to ảnh
                  </span>
                </button>
              </div>
            ) : null}

            {/* Meta */}
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <User className="w-3.5 h-3.5" />
                {post.author_name}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                {formatDateVi(post.created_at)}
              </span>
            </div>

            {post.description ? (
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                {post.description}
              </p>
            ) : null}

            {post.body_content ? (
              <div className="pt-4 border-t border-slate-100">
                <div className="text-sm sm:text-[15px] text-slate-800 leading-7 whitespace-pre-line">
                  {post.body_content}
                </div>
              </div>
            ) : null}

            {/* Nút link ngoài cho bài viết / hoạt động / album Google Drive */}
            {!showIframe && embed.openUrl ? (
              <div className="pt-2">
                <a
                  href={embed.openUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-medium transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                  {post.section === 'hoat_dong'
                    ? 'Xem trọn bộ album trên Google Drive'
                    : 'Mở tài liệu / liên kết gốc'}
                </a>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {lightboxOpen && safeImage ? (
        <Lightbox src={safeImage} alt={post.title} onClose={() => setLightboxOpen(false)} />
      ) : null}
    </>
  );
}
