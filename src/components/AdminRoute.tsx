import { useEffect, useState, type ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

interface AdminRouteProps {
  children: ReactNode;
}

type AuthState = 'loading' | 'authorized' | 'unauthorized';

export function AdminRoute({ children }: AdminRouteProps) {
  const [state, setState] = useState<AuthState>('loading');

  useEffect(() => {
    let active = true;

    async function verifyAdmin() {
      if (!isSupabaseConfigured) {
        if (active) setState('unauthorized');
        return;
      }

      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        if (active) setState('unauthorized');
        return;
      }

      const { data: isAdmin, error } = await supabase.rpc('is_admin');
      if (!active) return;

      if (error || isAdmin !== true) {
        setState('unauthorized');
        return;
      }

      setState('authorized');
    }

    void verifyAdmin();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      void verifyAdmin();
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  if (state === 'loading') {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <p className="text-sm font-medium text-slate-600">Đang kiểm tra quyền quản trị...</p>
      </div>
    );
  }

  if (state === 'unauthorized') {
    return <Navigate to="/admin/login" replace />;
  }

  return <>{children}</>;
}
