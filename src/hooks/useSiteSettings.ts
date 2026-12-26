import { useCallback, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { SiteSettings } from '../types/database';
import { DEFAULT_SITE_SETTINGS } from '../utils/constants';

export function useSiteSettings() {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);

  const refresh = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setSettings(DEFAULT_SITE_SETTINGS);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('site_settings')
        .select('*')
        .eq('id', 1)
        .maybeSingle<SiteSettings>();

      if (!error && data) {
        setSettings({
          ...DEFAULT_SITE_SETTINGS,
          ...data,
          hero_image_url: data.hero_image_url || DEFAULT_SITE_SETTINGS.hero_image_url,
        });
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { settings, loading, refresh };
}
