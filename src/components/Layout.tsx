import type { ReactNode } from 'react';
import { Footer } from './Footer';
import { Navbar } from './Navbar';
import { useSiteSettings } from '../hooks/useSiteSettings';

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { settings } = useSiteSettings();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar className={settings.class_name} />
      <main className="flex-1">{children}</main>
      <Footer className={settings.class_name} />
    </div>
  );
}
