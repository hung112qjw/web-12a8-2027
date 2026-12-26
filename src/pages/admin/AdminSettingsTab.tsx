import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Save, Upload } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { SiteSettings } from '../../types/database';
import { DEFAULT_SITE_SETTINGS } from '../../utils/constants';
import { isSafeImageSrc, parseSafeHttpsUrl } from '../../utils/embed';
import { compressImageFile } from '../../utils/imageCompress';

export function AdminSettingsTab() {
  const [form, setForm] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const { data } = await supabase
          .from('site_settings')
          .select('*')
          .eq('id', 1)
          .maybeSingle<SiteSettings>();
        if (data) setForm(data);
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, []);

  async function handleHeroUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setFeedback(null);
    try {
      const compressed = await compressImageFile(file);
      const path = `hero/${Date.now()}-${compressed.name}`;
      const { error } = await supabase.storage
        .from('class-media')
        .upload(path, compressed, { contentType: compressed.type, upsert: false });
      if (error) {
        setFeedback({ type: 'err', text: 'Upload ảnh bìa thất bại.' });
        return;
      }
      const {
        data: { publicUrl },
      } = supabase.storage.from('class-media').getPublicUrl(path);
      setForm((prev) => ({ ...prev, hero_image_url: publicUrl }));
      setFeedback({
        type: 'ok',
        text: `Đã nén ảnh (${Math.round(compressed.size / 1024)} KB) và tải lên. Bấm "Lưu cài đặt" để áp dụng.`,
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Không thể nén ảnh bìa.',
      });
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const { error } = await supabase.from('site_settings').upsert({
        id: 1,
        class_name: form.class_name.trim() || '12A8',
        hero_title: form.hero_title.trim(),
        hero_subtitle: form.hero_subtitle.trim(),
        hero_image_url: form.hero_image_url.trim() || '/images/hero-12a8.jpg',
        survey_form_url: form.survey_form_url.trim(),
      });
      if (error) {
        setFeedback({ type: 'err', text: 'Không thể lưu cài đặt. Kiểm tra lại dữ liệu.' });
      } else {
        setFeedback({ type: 'ok', text: 'Đã lưu cài đặt trang web thành công.' });
      }
    } finally {
      setSaving(false);
    }
  }

  const validQrUrl = parseSafeHttpsUrl(form.survey_form_url)?.toString() ?? null;

  if (loading) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-sm text-slate-500">
        Đang tải cài đặt...
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => void handleSubmit(e)}
      className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8"
    >
      <div className="lg:col-span-7 space-y-4">
        <h2 className="text-lg font-bold text-slate-900">Cài đặt trang chủ &amp; Khảo sát</h2>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Tên lớp</label>
          <input
            type="text"
            required
            maxLength={80}
            value={form.class_name}
            onChange={(e) => setForm((prev) => ({ ...prev, class_name: e.target.value }))}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Tiêu đề Banner / Khẩu hiệu</label>
          <input
            type="text"
            required
            value={form.hero_title}
            onChange={(e) => setForm((prev) => ({ ...prev, hero_title: e.target.value }))}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Mô tả ngắn dưới tiêu đề</label>
          <textarea
            rows={3}
            value={form.hero_subtitle}
            onChange={(e) => setForm((prev) => ({ ...prev, hero_subtitle: e.target.value }))}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm leading-relaxed"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Ảnh bìa tập thể lớp</label>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={form.hero_image_url}
              onChange={(e) => setForm((prev) => ({ ...prev, hero_image_url: e.target.value }))}
              className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
            <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-medium cursor-pointer shrink-0">
              <Upload className="w-4 h-4" />
              {uploading ? 'Đang tải...' : 'Đổi ảnh bìa'}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => void handleHeroUpload(e)}
                className="hidden"
                disabled={uploading}
              />
            </label>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Link Google Form khảo sát (mã QR tự cập nhật)
          </label>
          <input
            type="url"
            placeholder="https://docs.google.com/forms/..."
            value={form.survey_form_url}
            onChange={(e) => setForm((prev) => ({ ...prev, survey_form_url: e.target.value }))}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
          />
        </div>

        {feedback ? (
          <p
            className={`text-sm rounded-xl px-4 py-2.5 border ${
              feedback.type === 'ok'
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-red-50 text-red-700 border-red-200'
            }`}
          >
            {feedback.text}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Đang lưu...' : 'Lưu cài đặt'}
        </button>
      </div>

      <div className="lg:col-span-5 space-y-6">
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
            Xem trước ảnh bìa
          </p>
          {isSafeImageSrc(form.hero_image_url) ? (
            <img
              src={form.hero_image_url}
              alt="Xem trước ảnh bìa lớp"
              className="w-full aspect-video object-cover object-[50%_78%] rounded-xl border border-slate-200"
            />
          ) : null}
        </div>

        <div className="text-center rounded-xl border border-slate-200 p-5 bg-slate-50">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">
            Xem trước mã QR khảo sát
          </p>
          {validQrUrl ? (
            <div className="inline-flex p-3 bg-white rounded-xl border border-slate-200">
              <QRCodeSVG value={validQrUrl} size={140} level="M" />
            </div>
          ) : (
            <p className="text-xs text-slate-500">Dán link https:// hợp lệ để xem trước mã QR.</p>
          )}
        </div>
      </div>
    </form>
  );
}
