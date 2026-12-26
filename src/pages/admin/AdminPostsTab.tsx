import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  AlertTriangle,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { ContentType, Post, PostSection } from '../../types/database';
import {
  CONTENT_SECTIONS,
  CONTENT_TYPE_LABELS,
  formatDateVi,
  getSectionByKey,
} from '../../utils/constants';
import { isSafeImageSrc, parseEmbedUrl } from '../../utils/embed';
import { compressImageFile } from '../../utils/imageCompress';

interface FormState {
  section: PostSection;
  sub_category: string;
  content_type: ContentType;
  title: string;
  description: string;
  body_content: string;
  source_url: string;
  thumbnail_url: string;
  author_name: string;
  is_published: boolean;
}

const INITIAL_FORM: FormState = {
  section: 'video_cam_hung',
  sub_category: 'Video ngắn về cha mẹ',
  content_type: 'youtube',
  title: '',
  description: '',
  body_content: '',
  source_url: '',
  thumbnail_url: '',
  author_name: 'GVCN 12A8',
  is_published: true,
};

export function AdminPostsTab() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterSection, setFilterSection] = useState<PostSection | 'all'>('all');
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const loadPosts = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('posts')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) {
        setFeedback({ type: 'err', text: 'Không tải được danh sách bài viết.' });
      } else {
        setPosts((data as Post[]) ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPosts();
  }, [loadPosts]);

  function openCreate() {
    setEditingId(null);
    setForm(INITIAL_FORM);
    setFeedback(null);
    setEditorOpen(true);
  }

  function openEdit(post: Post) {
    setEditingId(post.id);
    setForm({
      section: post.section,
      sub_category: post.sub_category,
      content_type: post.content_type,
      title: post.title,
      description: post.description,
      body_content: post.body_content ?? '',
      source_url: post.source_url ?? '',
      thumbnail_url: post.thumbnail_url ?? '',
      author_name: post.author_name,
      is_published: post.is_published,
    });
    setFeedback(null);
    setEditorOpen(true);
  }

  function handleSectionChange(nextSection: PostSection) {
    const meta = getSectionByKey(nextSection);
    setForm((prev) => ({
      ...prev,
      section: nextSection,
      sub_category: meta.subCategories[0] ?? '',
      content_type: meta.defaultContentType,
    }));
  }

  async function handleImageUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setFeedback(null);
    try {
      const compressed = await compressImageFile(file);
      const path = `posts/${Date.now()}-${compressed.name}`;
      const { error: uploadError } = await supabase.storage
        .from('class-media')
        .upload(path, compressed, { contentType: compressed.type, upsert: false });

      if (uploadError) {
        setFeedback({
          type: 'err',
          text: 'Upload ảnh thất bại. Kiểm tra lại bucket class-media và quyền Admin.',
        });
        return;
      }

      const {
        data: { publicUrl },
      } = supabase.storage.from('class-media').getPublicUrl(path);

      setForm((prev) => ({ ...prev, thumbnail_url: publicUrl }));
      setFeedback({
        type: 'ok',
        text: `Đã nén (${Math.round(compressed.size / 1024)} KB) và tải ảnh lên thành công.`,
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Không thể nén hoặc tải ảnh.',
      });
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);

    if (!form.title.trim()) {
      setFeedback({ type: 'err', text: 'Tiêu đề không được để trống.' });
      return;
    }

    if (form.source_url.trim() && !form.source_url.trim().startsWith('https://')) {
      setFeedback({ type: 'err', text: 'Đường dẫn nguồn phải bắt đầu bằng https://.' });
      return;
    }

    setSaving(true);
    const payload = {
      section: form.section,
      sub_category: form.sub_category.trim() || 'Chung',
      content_type: form.content_type,
      title: form.title.trim(),
      description: form.description.trim(),
      body_content: form.body_content.trim() || null,
      source_url: form.source_url.trim() || null,
      thumbnail_url: form.thumbnail_url.trim() || null,
      author_name: form.author_name.trim() || 'Quản trị viên',
      is_published: form.is_published,
    };

    try {
      const { error } = editingId
        ? await supabase.from('posts').update(payload).eq('id', editingId)
        : await supabase.from('posts').insert(payload);

      if (error) {
        setFeedback({ type: 'err', text: 'Lưu bài thất bại. Kiểm tra lại dữ liệu nhập.' });
        return;
      }

      setEditorOpen(false);
      setEditingId(null);
      setFeedback({ type: 'ok', text: editingId ? 'Đã cập nhật bài viết.' : 'Đã đăng bài mới.' });
      await loadPosts();
    } finally {
      setSaving(false);
    }
  }

  async function handleTogglePublish(post: Post) {
    const { error } = await supabase
      .from('posts')
      .update({ is_published: !post.is_published })
      .eq('id', post.id);
    if (!error) {
      await loadPosts();
    }
  }

  async function handleDelete(post: Post) {
    const confirmed = window.confirm(`Xóa vĩnh viễn bài "${post.title}"?`);
    if (!confirmed) return;
    const { error } = await supabase.from('posts').delete().eq('id', post.id);
    if (!error) {
      setFeedback({ type: 'ok', text: 'Đã xóa bài viết.' });
      await loadPosts();
    }
  }

  const visiblePosts =
    filterSection === 'all' ? posts : posts.filter((p) => p.section === filterSection);

  const previewEmbed = parseEmbedUrl(form.source_url);
  const currentSectionMeta = getSectionByKey(form.section);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setFilterSection('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
              filterSection === 'all'
                ? 'bg-slate-900 text-white'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            Tất cả ({posts.length})
          </button>
          {CONTENT_SECTIONS.map((sec) => (
            <button
              key={sec.key}
              type="button"
              onClick={() => setFilterSection(sec.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                filterSection === sec.key
                  ? 'bg-blue-700 text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {sec.shortTitle}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          Thêm nội dung mới
        </button>
      </div>

      {feedback ? (
        <p
          className={`text-sm rounded-xl px-4 py-3 border ${
            feedback.type === 'ok'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-red-50 text-red-700 border-red-200'
          }`}
        >
          {feedback.text}
        </p>
      ) : null}

      {/* Form thêm / sửa */}
      {editorOpen ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4 pb-4 mb-5 border-b border-slate-100">
            <h2 className="text-lg font-bold text-slate-900">
              {editingId ? 'Chỉnh sửa nội dung' : 'Thêm nội dung mới'}
            </h2>
            <button
              type="button"
              onClick={() => setEditorOpen(false)}
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              aria-label="Đóng biểu mẫu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={(e) => void handleSave(e)} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Chuyên mục</label>
                  <select
                    value={form.section}
                    onChange={(e) => handleSectionChange(e.target.value as PostSection)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                  >
                    {CONTENT_SECTIONS.map((sec) => (
                      <option key={sec.key} value={sec.key}>
                        {sec.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Loại nội dung</label>
                  <select
                    value={form.content_type}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, content_type: e.target.value as ContentType }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                  >
                    {Object.entries(CONTENT_TYPE_LABELS).map(([val, label]) => (
                      <option key={val} value={val}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Nhánh con</label>
                  <input
                    type="text"
                    required
                    list="sub-category-suggestions"
                    value={form.sub_category}
                    onChange={(e) => setForm((prev) => ({ ...prev, sub_category: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                  <datalist id="sub-category-suggestions">
                    {currentSectionMeta.subCategories.map((sub) => (
                      <option key={sub} value={sub} />
                    ))}
                  </datalist>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Tác giả / Người đăng</label>
                  <input
                    type="text"
                    value={form.author_name}
                    onChange={(e) => setForm((prev) => ({ ...prev, author_name: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Tiêu đề *</label>
                <input
                  type="text"
                  required
                  maxLength={300}
                  value={form.title}
                  onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Mô tả ngắn</label>
                <textarea
                  rows={2}
                  maxLength={1000}
                  value={form.description}
                  onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Link nguồn (YouTube / Google Drive / Canva / Album Drive)
                </label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={form.source_url}
                  onChange={(e) => setForm((prev) => ({ ...prev, source_url: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
                {previewEmbed.kind === 'drive' ? (
                  <p className="mt-2 flex items-start gap-2 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    Hãy đảm bảo file Google Drive đã bật quyền <strong>"Bất kỳ ai có đường liên kết đều xem được"</strong> trước khi lưu.
                  </p>
                ) : null}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Ảnh bìa / Ảnh sơ đồ tư duy
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    placeholder="Dán link ảnh https://... hoặc tải ảnh lên"
                    value={form.thumbnail_url}
                    onChange={(e) => setForm((prev) => ({ ...prev, thumbnail_url: e.target.value }))}
                    className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                  <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-medium cursor-pointer shrink-0">
                    <Upload className="w-4 h-4" />
                    {uploading ? 'Đang nén & tải...' : 'Tải ảnh lên'}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) => void handleImageUpload(e)}
                      className="hidden"
                      disabled={uploading}
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Nội dung bài viết chi tiết <span className="text-slate-400 font-normal">(tùy chọn)</span>
                </label>
                <textarea
                  rows={5}
                  maxLength={20000}
                  value={form.body_content}
                  onChange={(e) => setForm((prev) => ({ ...prev, body_content: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm leading-relaxed"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_published}
                  onChange={(e) => setForm((prev) => ({ ...prev, is_published: e.target.checked }))}
                  className="w-4 h-4 rounded border-slate-300 text-blue-700"
                />
                Hiển thị công khai ngay
              </label>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
                >
                  {saving ? 'Đang lưu...' : editingId ? 'Lưu thay đổi' : 'Đăng bài'}
                </button>
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Hủy
                </button>
              </div>
            </div>

            {/* Live Preview */}
            <div className="lg:col-span-5 space-y-4">
              <h3 className="text-sm font-semibold text-slate-900">
                Xem trước trực tiếp (Live Preview)
              </h3>
              {previewEmbed.embedUrl ? (
                <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-900 aspect-video">
                  <iframe
                    src={previewEmbed.embedUrl}
                    title="Xem trước liên kết"
                    className="w-full h-full border-0"
                    allowFullScreen
                    loading="lazy"
                  />
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 aspect-video flex items-center justify-center p-4 text-center text-xs text-slate-500">
                  Dán link YouTube, Google Drive hoặc Canva để xem trước khung nhúng ngay tại đây.
                </div>
              )}

              {isSafeImageSrc(form.thumbnail_url) ? (
                <div>
                  <p className="text-xs font-medium text-slate-500 mb-1.5">Xem trước ảnh bìa:</p>
                  <img
                    src={form.thumbnail_url}
                    alt="Xem trước ảnh bìa"
                    className="w-full max-h-48 object-cover rounded-xl border border-slate-200"
                  />
                </div>
              ) : null}
            </div>
          </form>
        </div>
      ) : null}

      {/* Bảng danh sách */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Đang tải danh sách bài...</div>
        ) : visiblePosts.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            Chưa có bài viết nào trong bộ lọc này.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase tracking-wide">
                <tr>
                  <th className="px-4 py-3">Tiêu đề</th>
                  <th className="px-4 py-3 hidden sm:table-cell">Chuyên mục</th>
                  <th className="px-4 py-3 hidden md:table-cell">Ngày tạo</th>
                  <th className="px-4 py-3">Trạng thái</th>
                  <th className="px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visiblePosts.map((post) => {
                  const sec = getSectionByKey(post.section);
                  return (
                    <tr key={post.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3.5 max-w-xs">
                        <div className="font-semibold text-slate-900 line-clamp-1">
                          {post.title}
                        </div>
                        <div className="text-xs text-slate-500">{post.sub_category}</div>
                      </td>
                      <td className="px-4 py-3.5 hidden sm:table-cell">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${sec.accentBg} ${sec.accentText}`}
                        >
                          {sec.shortTitle}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 hidden md:table-cell text-xs text-slate-500">
                        {formatDateVi(post.created_at)}
                      </td>
                      <td className="px-4 py-3.5">
                        <button
                          type="button"
                          onClick={() => void handleTogglePublish(post)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium cursor-pointer ${
                            post.is_published
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {post.is_published ? (
                            <>
                              <Eye className="w-3.5 h-3.5" /> Hiện
                            </>
                          ) : (
                            <>
                              <EyeOff className="w-3.5 h-3.5" /> Ẩn
                            </>
                          )}
                        </button>
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openEdit(post)}
                          className="p-2 rounded-lg text-slate-600 hover:bg-blue-50 hover:text-blue-700 cursor-pointer"
                          aria-label="Sửa bài"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDelete(post)}
                          className="p-2 rounded-lg text-slate-600 hover:bg-red-50 hover:text-red-700 cursor-pointer"
                          aria-label="Xóa bài"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
