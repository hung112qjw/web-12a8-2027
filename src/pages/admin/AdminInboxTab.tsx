import { useCallback, useEffect, useState } from 'react';
import { Archive, CheckCircle2, Clock, Send } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { InboxMessage, InboxStatus } from '../../types/database';
import { formatDateVi } from '../../utils/constants';

interface AdminInboxTabProps {
  onPendingCountChange: (count: number) => void;
}

const STATUS_LABELS: Record<InboxStatus, string> = {
  pending: 'Chờ trả lời',
  replied: 'Đã trả lời',
  archived: 'Lưu trữ',
};

export function AdminInboxTab({ onPendingCountChange }: AdminInboxTabProps) {
  const [messages, setMessages] = useState<InboxMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<InboxStatus | 'all'>('pending');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [publicDrafts, setPublicDrafts] = useState<Record<string, boolean>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadMessages = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await supabase
        .from('inbox_messages')
        .select('*')
        .order('created_at', { ascending: false });

      const rows = (data as InboxMessage[]) ?? [];
      setMessages(rows);
      onPendingCountChange(rows.filter((r) => r.status === 'pending').length);

      const drafts: Record<string, string> = {};
      const pub: Record<string, boolean> = {};
      rows.forEach((m) => {
        drafts[m.id] = m.reply_content ?? '';
        pub[m.id] = m.is_public;
      });
      setReplyDrafts(drafts);
      setPublicDrafts(pub);
    } finally {
      setLoading(false);
    }
  }, [onPendingCountChange]);

  useEffect(() => {
    void loadMessages();
  }, [loadMessages]);

  async function handleSaveReply(msg: InboxMessage) {
    const replyText = (replyDrafts[msg.id] ?? '').trim();
    if (!replyText) {
      setFeedback('Vui lòng nhập nội dung phản hồi trước khi lưu.');
      return;
    }
    setSavingId(msg.id);
    setFeedback(null);
    try {
      const { error } = await supabase
        .from('inbox_messages')
        .update({
          reply_content: replyText,
          status: 'replied',
          is_public: Boolean(publicDrafts[msg.id]),
          replied_at: new Date().toISOString(),
        })
        .eq('id', msg.id);

      if (!error) {
        setFeedback(`Đã lưu phản hồi cho mã ${msg.tracking_code}.`);
        await loadMessages();
      }
    } finally {
      setSavingId(null);
    }
  }

  async function handleArchive(msg: InboxMessage) {
    const nextStatus: InboxStatus =
      msg.status === 'archived' ? (msg.reply_content ? 'replied' : 'pending') : 'archived';
    const { error } = await supabase
      .from('inbox_messages')
      .update({ status: nextStatus, is_public: nextStatus === 'archived' ? false : msg.is_public })
      .eq('id', msg.id);
    if (!error) {
      await loadMessages();
    }
  }

  const visibleMessages =
    filter === 'all' ? messages : messages.filter((m) => m.status === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        {(['pending', 'replied', 'archived', 'all'] as const).map((status) => {
          const count =
            status === 'all'
              ? messages.length
              : messages.filter((m) => m.status === status).length;
          return (
            <button
              key={status}
              type="button"
              onClick={() => setFilter(status)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                filter === status
                  ? 'bg-blue-700 text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {status === 'all' ? 'Tất cả' : STATUS_LABELS[status]} ({count})
            </button>
          );
        })}
      </div>

      {feedback ? (
        <p className="text-sm bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl px-4 py-2.5">
          {feedback}
        </p>
      ) : null}

      {loading ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-sm text-slate-500">
          Đang tải hộp thư...
        </div>
      ) : visibleMessages.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-sm text-slate-500">
          Không có thư nào trong mục này.
        </div>
      ) : (
        <div className="space-y-4">
          {visibleMessages.map((msg) => (
            <article
              key={msg.id}
              className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-mono font-bold text-slate-900 bg-slate-100 px-2.5 py-1 rounded-lg">
                    {msg.tracking_code}
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 font-medium">
                    {msg.topic}
                  </span>
                  <span className="text-slate-500">
                    {msg.sender_name} • {formatDateVi(msg.created_at)}
                  </span>
                </div>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
                    msg.status === 'replied'
                      ? 'bg-emerald-50 text-emerald-700'
                      : msg.status === 'archived'
                        ? 'bg-slate-100 text-slate-600'
                        : 'bg-amber-50 text-amber-700'
                  }`}
                >
                  {msg.status === 'replied' ? (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  ) : (
                    <Clock className="w-3.5 h-3.5" />
                  )}
                  {STATUS_LABELS[msg.status]}
                </span>
              </div>

              <div className="rounded-xl bg-slate-50 border border-slate-100 p-4 text-sm text-slate-800 whitespace-pre-line leading-relaxed">
                {msg.content}
              </div>

              <div className="space-y-3">
                <label className="block text-xs font-semibold text-slate-600">
                  Nội dung phản hồi
                </label>
                <textarea
                  rows={3}
                  maxLength={5000}
                  value={replyDrafts[msg.id] ?? ''}
                  onChange={(e) =>
                    setReplyDrafts((prev) => ({ ...prev, [msg.id]: e.target.value }))
                  }
                  placeholder="Soạn lời khuyên / giải đáp..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-blue-500 focus:outline-none leading-relaxed"
                />

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(publicDrafts[msg.id])}
                      onChange={(e) =>
                        setPublicDrafts((prev) => ({ ...prev, [msg.id]: e.target.checked }))
                      }
                      className="w-4 h-4 rounded border-slate-300 text-blue-700"
                    />
                    Hiển thị công khai ở mục Hỏi–Đáp (ẩn mã tra cứu)
                  </label>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void handleArchive(msg)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      <Archive className="w-3.5 h-3.5" />
                      {msg.status === 'archived' ? 'Khôi phục' : 'Lưu trữ'}
                    </button>
                    <button
                      type="button"
                      disabled={savingId === msg.id}
                      onClick={() => void handleSaveReply(msg)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      {savingId === msg.id ? 'Đang lưu...' : 'Lưu phản hồi'}
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
