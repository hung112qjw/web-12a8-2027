import { Link } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { SECTIONS } from '../utils/constants';

interface FooterProps {
  className: string;
}

export function Footer({ className }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-blue-700 text-white text-xs font-extrabold">
                {className.slice(-2) || 'A8'}
              </span>
              <span className="font-bold text-slate-900">Lớp {className}</span>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed max-w-xs">
              Không gian học tập, hướng nghiệp, chia sẻ tài liệu và lắng nghe ẩn danh dành cho tập thể {className}.
            </p>
          </div>

          <div className="md:col-span-2">
            <h2 className="text-sm font-semibold text-slate-900 mb-3">Chuyên mục</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-2 gap-x-4">
              {SECTIONS.map((section) => (
                <Link
                  key={section.key}
                  to={section.path}
                  className="text-sm text-slate-600 hover:text-blue-700 transition-colors"
                >
                  {section.title}
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500">
          <p>© {year} Tập thể lớp {className}. Không thu thập email hay tài khoản học sinh.</p>
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 text-slate-500 hover:text-blue-700 transition-colors"
          >
            <Lock className="w-3.5 h-3.5" />
            Quản trị viên
          </Link>
        </div>
      </div>
    </footer>
  );
}
