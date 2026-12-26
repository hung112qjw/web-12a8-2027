import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, FileText, Inbox, LogOut, Settings } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { AdminInboxTab } from './AdminInboxTab';
import { AdminPostsTab } from './AdminPostsTab';
import { AdminSettingsTab } from './AdminSettingsTab';

type TabKey = 'posts' | 'inbox' | 'settings';

export function AdminDashboardPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabKey>('posts');
  const [pendingCount, setPendingCount] = useState(0);

  async function handleSignOut() {
    await supabase.auth.signOut();
    navigate('/', { replace: true });
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-blue-700 shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Trang công khai</span>
            </Link>
            <h1 className="text-base sm:text-lg font-bold text-slate-900 truncate">
              Quản trị Lớp 12A8
            </h1>
          </div>

          <button
            type="button"
            onClick={() => void handleSignOut()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer shrink-0"
          >
            <LogOut className="w-4 h-4" />
            Đăng xuất
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* Tabs */}
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-4">
          <button
            type="button"
            onClick={() => setActiveTab('posts')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold cursor-pointer transition-colors ${
              activeTab === 'posts'
                ? 'bg-blue-700 text-white'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <FileText className="w-4 h-4" />
            Quản lý Nội dung
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('inbox')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold cursor-pointer transition-colors ${
              activeTab === 'inbox'
                ? 'bg-blue-700 text-white'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Inbox className="w-4 h-4" />
            Hộp thư tư vấn
            {pendingCount > 0 ? (
              <span
                className={`inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-xs font-bold ${
                  activeTab === 'inbox'
                    ? 'bg-white text-blue-700'
                    : 'bg-amber-500 text-white'
                }`}
              >
                {pendingCount}
              </span>
            ) : null}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('settings')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold cursor-pointer transition-colors ${
              activeTab === 'settings'
                ? 'bg-blue-700 text-white'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Settings className="w-4 h-4" />
            Cài đặt Trang web
          </button>
        </div>

        {activeTab === 'posts' ? <AdminPostsTab /> : null}
        {activeTab === 'inbox' ? (
          <AdminInboxTab onPendingCountChange={setPendingCount} />
        ) : null}
        {activeTab === 'settings' ? <AdminSettingsTab /> : null}
      </main>
    </div>
  );
}
