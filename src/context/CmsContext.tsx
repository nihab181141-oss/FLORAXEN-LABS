import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  APPROVED_PALETTES,
  DEFAULT_GLOBAL_SETTINGS,
  FONT_PAIRINGS,
  type GlobalSiteSettings,
} from '@/config/designTokens';
import {
  subscribeGlobalSettings,
  subscribePublishedPages,
  type CmsPageRecord,
} from '@/lib/cmsService';
import { normalizeSlug } from '@/lib/sanitize';

interface CmsContextValue {
  publishedPagesBySlug: Record<string, CmsPageRecord>;
  globalSettings: GlobalSiteSettings;
  loaded: boolean;
}

const CmsContext = createContext<CmsContextValue>({
  publishedPagesBySlug: {},
  globalSettings: DEFAULT_GLOBAL_SETTINGS,
  loaded: false,
});

export function CmsProvider({ children }: { children: ReactNode }) {
  const [pages, setPages] = useState<CmsPageRecord[]>([]);
  const [globalSettings, setGlobalSettings] = useState<GlobalSiteSettings>(DEFAULT_GLOBAL_SETTINGS);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const unsubPages = subscribePublishedPages((list) => {
      setPages(list);
      setLoaded(true);
    });
    const unsubSettings = subscribeGlobalSettings((settings) => {
      setGlobalSettings(settings);
    });
    return () => {
      unsubPages();
      unsubSettings();
    };
  }, []);

  // Apply controlled brand theme CSS variables dynamically
  useEffect(() => {
    const palette = APPROVED_PALETTES[globalSettings.theme.paletteId] || APPROVED_PALETTES['sky-cobalt'];
    const fonts = FONT_PAIRINGS[globalSettings.theme.fontPairingId] || FONT_PAIRINGS['studio-antonio'];
    const root = document.documentElement.style;

    root.setProperty('--color-primary', palette.primary);
    root.setProperty('--color-primary-hover', palette.primaryHover);
    root.setProperty('--color-accent', palette.accent);
    root.setProperty('--color-lime', palette.lime);
    root.setProperty('--color-surface-secondary', palette.surfaceSecondary);
    root.setProperty('--color-heading', palette.heading);
    root.setProperty('--font-heading', fonts.heading);
    root.setProperty('--font-sans', fonts.sans);
    root.setProperty('--container-max-width', globalSettings.theme.containerWidth || '1280px');
    root.setProperty(
      '--cms-btn-radius',
      globalSettings.theme.buttonStyle === 'sharp'
        ? '0.375rem'
        : globalSettings.theme.buttonStyle === 'rounded'
          ? '0.875rem'
          : '9999px'
    );
    document.documentElement.dataset.cmsSpacing = globalSettings.theme.spacingScale || 'balanced';
    document.documentElement.dataset.cmsFont = globalSettings.theme.fontPairingId || 'studio-antonio';
  }, [globalSettings.theme]);

  const publishedPagesBySlug = useMemo(() => {
    const map: Record<string, CmsPageRecord> = {};
    for (const page of pages) {
      if (page.status === 'published' && page.publishedData) {
        map[normalizeSlug(page.slug)] = page;
      }
    }
    return map;
  }, [pages]);

  const value = useMemo(
    () => ({ publishedPagesBySlug, globalSettings, loaded }),
    [publishedPagesBySlug, globalSettings, loaded]
  );

  return <CmsContext.Provider value={value}>{children}</CmsContext.Provider>;
}

export function useCms() {
  return useContext(CmsContext);
}
