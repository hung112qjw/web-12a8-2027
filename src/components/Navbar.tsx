import { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ChevronDown, Lock, Menu, X } from 'lucide-react';
import { SECTIONS } from '../utils/constants';

interface NavbarProps {
  className: string;
}

export function Navbar({ className }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<'video' | 'hoclieu' | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
    setOpenDropdown(null);
  }, [location.pathname]);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setOpenDropdown(null);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const isVideoActive =
    location.pathname === '/video-cam-hung' || location.pathname === '/video-tu-hoc';
  const isDocsActive =
    location.pathname === '/san-pham' ||
    location.pathname === '/tuyen-sinh' ||
    location.pathname === '/sach';

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
      isActive
        ? 'bg-blue-50 text-blue-700'
        : 'text-slate-700 hover:text-slate-900 hover:bg-slate-100'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link
          to="/"
          className="flex items-center gap-2.5 text-slate-900 font-bold text-lg tracking-tight shrink-0"
        >
          <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-blue-700 text-white text-sm font-extrabold">
            {className.slice(-2) || 'A8'}
          </span>
          <span>Lớp {className}</span>
        </Link>

        {/* Desktop nav: gọn 6 mục */}
        <nav
          ref={dropdownRef}
          aria-label="Điều hướng chính"
          className="hidden md:flex items-center gap-1"
        >
          <NavLink to="/" end className={navLinkClass}>
            Trang chủ
          </NavLink>
          <NavLink to="/goc-tu-van" className={navLinkClass}>
            Góc tư vấn
          </NavLink>

          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenDropdown((prev) => (prev === 'video' ? null : 'video'))}
              aria-expanded={openDropdown === 'video'}
              className={`inline-flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                isVideoActive
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-slate-700 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              Video
              <ChevronDown className="w-4 h-4" />
            </button>
            {openDropdown === 'video' ? (
              <div className="absolute left-0 mt-2 w-60 bg-white border border-slate-200 rounded-xl shadow-lg py-1.5 z-50">
                <Link
                  to="/video-cam-hung"
                  className="block px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 hover:text-blue-700"
                >
                  <div className="font-medium">Video truyền cảm hứng</div>
                  <div className="text-xs text-slate-500">Gia đình &amp; động lực</div>
                </Link>
                <Link
                  to="/video-tu-hoc"
                  className="block px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 hover:text-blue-700"
                >
                  <div className="font-medium">Video tự học</div>
                  <div className="text-xs text-slate-500">Bài giảng thầy cô theo môn</div>
                </Link>
              </div>
            ) : null}
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenDropdown((prev) => (prev === 'hoclieu' ? null : 'hoclieu'))}
              aria-expanded={openDropdown === 'hoclieu'}
              className={`inline-flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                isDocsActive
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-slate-700 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              Học liệu
              <ChevronDown className="w-4 h-4" />
            </button>
            {openDropdown === 'hoclieu' ? (
              <div className="absolute left-0 mt-2 w-64 bg-white border border-slate-200 rounded-xl shadow-lg py-1.5 z-50">
                <Link
                  to="/san-pham"
                  className="block px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 hover:text-blue-700"
                >
                  <div className="font-medium">Sản phẩm HS theo chủ đề</div>
                  <div className="text-xs text-slate-500">Canva, PowerPoint &amp; sơ đồ tư duy</div>
                </Link>
                <Link
                  to="/tuyen-sinh"
                  className="block px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 hover:text-blue-700"
                >
                  <div className="font-medium">Đại học &amp; Tuyển sinh</div>
                  <div className="text-xs text-slate-500">Bài viết &amp; thông tin trường</div>
                </Link>
                <Link
                  to="/sach"
                  className="block px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 hover:text-blue-700"
                >
                  <div className="font-medium">Sách truyền cảm hứng</div>
                  <div className="text-xs text-slate-500">Kỹ năng &amp; định hướng</div>
                </Link>
              </div>
            ) : null}
          </div>

          <NavLink to="/hoat-dong" className={navLinkClass}>
            Hoạt động lớp
          </NavLink>

          <Link
            to="/admin"
            className="ml-2 inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-600 border border-slate-200 hover:border-slate-300 hover:text-slate-900 transition-colors whitespace-nowrap"
            title="Trang quản trị"
          >
            <Lock className="w-3.5 h-3.5" />
            Admin
          </Link>
        </nav>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Đóng menu' : 'Mở menu'}
          aria-expanded={mobileOpen}
          className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-slate-700 hover:bg-slate-100 cursor-pointer"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen ? (
        <div className="md:hidden border-t border-slate-200 bg-white">
          <nav aria-label="Điều hướng di động" className="px-4 py-3 space-y-1">
            <NavLink to="/" end className={({ isActive }) => `block px-3 py-2.5 rounded-lg text-sm font-medium ${isActive ? 'bg-blue-50 text-blue-700' : 'text-slate-700 hover:bg-slate-50'}`}>
              Trang chủ
            </NavLink>
            {SECTIONS.map((section) => (
              <NavLink
                key={section.key}
                to={section.path}
                className={({ isActive }) =>
                  `block px-3 py-2.5 rounded-lg text-sm font-medium ${
                    isActive ? 'bg-blue-50 text-blue-700' : 'text-slate-700 hover:bg-slate-50'
                  }`
                }
              >
                {section.title}
              </NavLink>
            ))}
            <div className="pt-2 mt-2 border-t border-slate-100">
              <Link
                to="/admin"
                className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50"
              >
                <Lock className="w-4 h-4" />
                Đăng nhập Admin
              </Link>
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
