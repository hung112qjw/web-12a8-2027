import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  Check,
  Clock,
  Copy,
  ExternalLink,
  MessageCircleQuestion,
  Search,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { EmptyState } from '../components/EmptyState';
import { ListSkeleton } from '../components/LoadingSkeleton';
import { useSiteSettings } from '../hooks/useSiteSettings';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { InboxLookupResult, PublicQaMessage } from '../types/database';
import {
  formatDateVi,
  INBOX_COOLDOWN_MS,
  INBOX_HISTORY_KEY,
  INBOX_LAST_SUBMIT_KEY,
  INBOX_TOPICS,
} from '../utils/constants';
import { parseSafeHttpsUrl } from '../utils/embed';

function loadSavedCodes(): string[] {
  try {
    const raw = localStorage.getItem(INBOX_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === 'string').slice(0, 12);
  } catch {
    return [];
  }
}

function saveCodeToHistory(code: string): string[] {
  const existing = loadSavedCodes().filter((item) => item !== code);
  const next = [code, ...existing].slice(0, 12);
  try {
    localStorage.setItem(INBOX_HISTORY_KEY, JSON.stringify(next));
  } catch {
    // Bỏ qua lỗi khi trình duyệt chặn localStorage
  }
  return next;
}

export function GuidancePage() {
  const { settings } = useSiteSettings();
  const safeSurveyUrl = parseSafeHttpsUrl(settings.survey_form_url)?.toString() ?? null;

  // Form gửi ẩn danh
  const [senderName, setSenderName] = useState('');
  const [topic, setTopic] = useState(INBOX_TOPICS[0]);
  const [content, setContent] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [createdCode, setCreatedCode] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [savedCodes, setSavedCodes] = useState<string[]>(() => loadSavedCodes());

  // Tra cứu bằng mã
  const [lookupInput, setLookupInput] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [lookupResult, setLookupResult] = useState<InboxLookupResult | null>(null);

  // Hỏi – đáp công khai
  const [qaList, setQaList] = useState<PublicQaMessage[]>([]);
  const [qaLoading, setQaLoading] = useState<boolean>(isSupabaseConfigured);

  useEffect(() => {
    let active = true;
    async function loadPublicQa() {
      if (!isSupabaseConfigured) {
        setQaLoading(false);
        return;
      }
      setQaLoading(true);
      try {
        const { data } = await supabase
          .from('public_qa_messages')
          .select('id, sender_name, topic, content, reply_content, created_at, replied_at')
          .limit(30);
        if (active && data) {
          setQaList(data as PublicQaMessage[]);
        }
      } finally {
        if (active) setQaLoading(false);
      }
    }
    void loadPublicQa();
    return () => {
      active = false;
    };
  }, []);

  const handleLookup = useCallback(async (codeToSearch: string) => {
    const clean = codeToSearch.trim().toUpperCase();
    if (!clean) {
      setLookupError('Vui lòng nhập mã tra cứu (ví dụ: HT-AB12C).');
      return;
    }
    if (!isSupabaseConfigured) {
      setLookupError('Chưa kết nối Supabase.');
      return;
    }
    setLookupInput(clean);
    setLookupLoading(true);
    setLookupError(null);
    setLookupResult(null);

    try {
      const { data, error } = await supabase.rpc('get_inbox_message_by_code', {
        p_code: clean,
      });

      if (error) {
        setLookupError('Không thể tra cứu lúc này. Vui lòng thử lại sau.');
        return;
      }
      const rows = (data as InboxLookupResult[]) ?? [];
      if (rows.length === 0) {
        setLookupError('Không tìm thấy câu hỏi nào khớp mã này. Bạn kiểm tra lại ký tự nhé.');
      } else {
        setLookupResult(rows[0]);
      }
    } catch {
      setLookupError('Lỗi kết nối khi tra cứu mã.');
    } finally {
      setLookupLoading(false);
    }
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError(null);
    setCreatedCode(null);

    // Honeypot chống bot
    if (honeypot.trim() !== '') {
      return;
    }

    const trimmedContent = content.trim();
    if (trimmedContent.length < 5) {
      setSubmitError('Nội dung cần ít nhất 5 ký tự để thầy cô hiểu rõ vấn đề.');
      return;
    }
    if (trimmedContent.length > 2000) {
      setSubmitError('Nội dung tối đa 2.000 ký tự.');
      return;
    }

    // Cooldown 30 giây chống spam
    try {
      const lastSubmit = Number(localStorage.getItem(INBOX_LAST_SUBMIT_KEY) ?? '0');
      const remaining = INBOX_COOLDOWN_MS - (Date.now() - lastSubmit);
      if (remaining > 0) {
        const secs = Math.ceil(remaining / 1000);
        setSubmitError(`Bạn vừa gửi một câu hỏi. Vui lòng chờ ${secs} giây trước khi gửi tiếp.`);
        return;
      }
    } catch {
      // Bỏ qua nếu localStorage bị chặn
    }

    if (!isSupabaseConfigured) {
      setSubmitError('Hệ thống chưa kết nối Supabase. Vui lòng hoàn tất cấu hình.');
      return;
    }

    setSubmitting(true);
    try {
      const { data, error } = await supabase.rpc('submit_inbox_message', {
        p_sender_name: senderName.trim() || 'Ẩn danh',
        p_topic: topic,
        p_content: trimmedContent,
      });

      if (error || typeof data !== 'string') {
        setSubmitError('Không thể gửi câu hỏi lúc này. Vui lòng kiểm tra kết nối và thử lại.');
        return;
      }

      try {
        localStorage.setItem(INBOX_LAST_SUBMIT_KEY, String(Date.now()));
      } catch {
        // ignore
      }
      const nextHistory = saveCodeToHistory(data);
      setSavedCodes(nextHistory);
      setCreatedCode(data);
      setContent('');
      setSenderName('');
      setCopiedCode(false);
    } catch {
      setSubmitError('Đã có lỗi mạng khi gửi câu hỏi.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCopyCode(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2500);
    } catch {
      setCopiedCode(false);
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-12">
      {/* Header */}
      <div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 mb-3">
          <ShieldCheck className="w-3.5 h-3.5" />
          Không cần đăng nhập • Bảo mật ẩn danh
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-2">
          Góc tư vấn lớp {settings.class_name}
        </h1>
        <p className="text-base text-slate-600 max-w-2xl leading-relaxed">
          Quét mã làm khảo sát nhanh, gửi câu hỏi ẩn danh nhận mã tra cứu riêng, hoặc xem lại các chia sẻ hữu ích trong mục Hỏi – Đáp công khai.
        </p>
      </div>

      {/* Khối 1: Form ẩn danh + QR Khảo sát */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Form gửi câu hỏi ẩn danh */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
          <h2 className="text-xl font-bold text-slate-900 mb-1.5">
            Hộp thư ý tưởng &amp; tư vấn ẩn danh
          </h2>
          <p className="text-sm text-slate-600 mb-6">
            Hệ thống không thu thập email hay tài khoản. Sau khi gửi, bạn sẽ nhận một mã riêng dạng <span className="font-mono font-semibold text-slate-900">HT-XXXXX</span> để xem phản hồi.
          </p>

          {createdCode ? (
            <div className="mb-6 rounded-2xl bg-emerald-50 border border-emerald-200 p-5">
              <p className="text-sm font-semibold text-emerald-900 mb-2">
                Đã gửi thành công! Hãy lưu lại mã tra cứu của bạn:
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-mono text-2xl font-extrabold tracking-wider text-emerald-900 bg-white px-4 py-2 rounded-xl border border-emerald-200">
                  {createdCode}
                </span>
                <button
                  type="button"
                  onClick={() => void handleCopyCode(createdCode)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-medium cursor-pointer transition-colors"
                >
                  {copiedCode ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {copiedCode ? 'Đã sao chép' : 'Sao chép mã'}
                </button>
              </div>
              <p className="text-xs text-emerald-800 mt-3">
                Mã này cũng đã được lưu tự động trên thiết bị này để lần sau bạn bấm xem lại nhanh.
              </p>
            </div>
          ) : null}

          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
            {/* Honeypot field ẩn */}
            <input
              type="text"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
              className="hidden"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="inbox-sender"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Biệt danh <span className="text-slate-400 font-normal">(tùy chọn)</span>
                </label>
                <input
                  id="inbox-sender"
                  type="text"
                  maxLength={80}
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="Để trống sẽ ghi là Ẩn danh"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="inbox-topic"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Chủ đề
                </label>
                <select
                  id="inbox-topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 bg-white focus:border-blue-500 focus:outline-none"
                >
                  {INBOX_TOPICS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="inbox-content"
                  className="block text-sm font-medium text-slate-700"
                >
                  Nội dung câu hỏi / ý tưởng <span className="text-red-500">*</span>
                </label>
                <span className="text-xs text-slate-400">
                  {content.length}/2000
                </span>
              </div>
              <textarea
                id="inbox-content"
                rows={5}
                required
                maxLength={2000}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Chia sẻ điều bạn đang băn khoăn hoặc góp ý cho lớp 12A8..."
                className="w-full px-3.5 py-3 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none leading-relaxed"
              />
            </div>

            {submitError ? (
              <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-2.5">
                {submitError}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" />
              {submitting ? 'Đang gửi...' : 'Gửi ẩn danh'}
            </button>
          </form>
        </section>

        {/* Cột phải: Mã QR Khảo sát */}
        <aside className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm text-center">
          <h2 className="text-xl font-bold text-slate-900 mb-1.5">
            Mã QR khảo sát
          </h2>
          <p className="text-sm text-slate-600 mb-6">
            Quét bằng camera điện thoại hoặc bấm nút bên dưới để mở biểu mẫu Google Form.
          </p>

          {safeSurveyUrl ? (
            <>
              <div className="inline-flex p-4 rounded-2xl bg-white border border-slate-200 shadow-xs mb-5">
                <QRCodeSVG
                  value={safeSurveyUrl}
                  size={196}
                  level="M"
                  includeMargin={false}
                />
              </div>
              <div>
                <a
                  href={safeSurveyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 w-full px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                  Mở Form khảo sát ngay
                </a>
              </div>
            </>
          ) : (
            <EmptyState
              title="Chưa gắn link khảo sát"
              description="Quản trị viên có thể dán link Google Form trong trang /admin → Cài đặt trang web."
            />
          )}
        </aside>
      </div>

      {/* Khối 2: Tra cứu phản hồi bằng mã */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
        <h2 className="text-xl font-bold text-slate-900 mb-1.5">
          Tra cứu phản hồi bằng mã
        </h2>
        <p className="text-sm text-slate-600 mb-5">
          Nhập mã tra cứu <span className="font-mono font-medium">HT-XXXXX</span> hoặc chọn nhanh mã đã gửi trên máy này.
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleLookup(lookupInput);
          }}
          className="flex flex-col sm:flex-row gap-3 max-w-xl"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={lookupInput}
              onChange={(e) => setLookupInput(e.target.value.toUpperCase())}
              placeholder="Ví dụ: HT-AB12C"
              aria-label="Nhập mã tra cứu"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm font-mono text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={lookupLoading}
            className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-sm font-semibold cursor-pointer transition-colors"
          >
            {lookupLoading ? 'Đang tìm...' : 'Tra cứu'}
          </button>
        </form>

        {savedCodes.length > 0 ? (
          <div className="mt-4">
            <p className="text-xs font-medium text-slate-500 mb-2">
              Mã bạn đã gửi trên máy này:
            </p>
            <div className="flex flex-wrap gap-2">
              {savedCodes.map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => void handleLookup(code)}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 font-mono text-xs font-semibold transition-colors cursor-pointer"
                >
                  {code}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {lookupError ? (
          <p className="mt-5 text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
            {lookupError}
          </p>
        ) : null}

        {lookupResult ? (
          <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="font-mono text-sm font-bold text-slate-900">
                  {lookupResult.tracking_code}
                </span>
                <span className="text-xs text-slate-500">• {lookupResult.topic}</span>
              </div>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
                  lookupResult.status === 'replied'
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-amber-50 text-amber-700'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                {lookupResult.status === 'replied' ? 'Đã trả lời' : 'Đang chờ phản hồi'}
              </span>
            </div>

            <div>
              <p className="text-xs font-medium text-slate-500 mb-1">
                Câu hỏi của {lookupResult.sender_name} ({formatDateVi(lookupResult.created_at)}):
              </p>
              <p className="text-sm text-slate-800 whitespace-pre-line leading-relaxed">
                {lookupResult.content}
              </p>
            </div>

            {lookupResult.reply_content ? (
              <div className="rounded-xl bg-white border border-emerald-200 p-4">
                <p className="text-xs font-semibold text-emerald-800 mb-1">
                  Phản hồi từ thầy cô / Ban tư vấn{' '}
                  {lookupResult.replied_at ? `(${formatDateVi(lookupResult.replied_at)})` : ''}:
                </p>
                <p className="text-sm text-slate-800 whitespace-pre-line leading-relaxed">
                  {lookupResult.reply_content}
                </p>
              </div>
            ) : (
              <p className="text-xs text-slate-500">
                Câu hỏi đang chờ được đọc và trả lời. Bạn quay lại tra cứu sau nhé.
              </p>
            )}
          </div>
        ) : null}
      </section>

      {/* Khối 3: Hỏi – Đáp công khai */}
      <section>
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
            Hỏi – Đáp công khai
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Những câu hỏi hữu ích được ban tư vấn cho phép chia sẻ để cả lớp cùng tham khảo. Mã tra cứu cá nhân luôn được ẩn.
          </p>
        </div>

        {qaLoading ? (
          <ListSkeleton count={3} />
        ) : qaList.length === 0 ? (
          <EmptyState
            icon={<MessageCircleQuestion className="w-6 h-6" />}
            title="Chưa có câu hỏi công khai"
            description="Khi Admin bật công khai cho các câu hỏi đã trả lời, nội dung sẽ hiển thị tại đây."
          />
        ) : (
          <div className="space-y-4">
            {qaList.map((item) => (
              <article
                key={item.id}
                className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 font-medium">
                    {item.topic}
                  </span>
                  <span>
                    {item.sender_name} • {formatDateVi(item.replied_at ?? item.created_at)}
                  </span>
                </div>
                <p className="text-base font-semibold text-slate-900 whitespace-pre-line leading-relaxed">
                  {item.content}
                </p>
                <div className="rounded-xl bg-slate-50 border border-slate-100 p-4">
                  <p className="text-xs font-semibold text-blue-700 mb-1">
                    Trả lời từ Ban tư vấn
                  </p>
                  <p className="text-sm text-slate-700 whitespace-pre-line leading-relaxed">
                    {item.reply_content}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
