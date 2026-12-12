import { useEffect, useRef, useState } from 'react';
import {
  Palette,
  Type,
  Layout,
  Megaphone,
  Save,
  Plus,
  Trash2,
  Check,
  Loader2,
  RotateCcw,
  Globe,
  Image as ImageIcon,
  Columns3,
} from 'lucide-react';
import {
  APPROVED_PALETTES,
  DEFAULT_GLOBAL_SETTINGS,
  FONT_PAIRINGS,
  type ButtonStyleId,
  type ContainerWidthId,
  type FontPairingId,
  type GlobalSiteSettings,
  type PaletteId,
  type SpacingScaleId,
} from '@/config/designTokens';
import { saveGlobalSiteSettings, subscribeGlobalSettings } from '@/lib/cmsService';
import { MediaPickerModal } from '@/pages/admin/MediaManager';

export default function DesignControls() {
  const [settings, setSettings] = useState<GlobalSiteSettings>(DEFAULT_GLOBAL_SETTINGS);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');
  const [error, setError] = useState('');
  const [ogPickerOpen, setOgPickerOpen] = useState(false);
  const noticeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const unsubscribe = subscribeGlobalSettings(setSettings);
    return () => {
      unsubscribe();
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
    };
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setError('');
    setSavedNotice('');
    try {
      await saveGlobalSiteSettings(settings);
      setSavedNotice('Global theme, navigation, footer & SEO defaults published live across all pages.');
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
      noticeTimerRef.current = window.setTimeout(() => {
        setSavedNotice('');
        noticeTimerRef.current = null;
      }, 3500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save global settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefaults = () => {
    setSettings((prev) => ({
      ...DEFAULT_GLOBAL_SETTINGS,
      version: prev.version,
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-sugo text-4xl sm:text-5xl font-black uppercase text-heading leading-[0.9] tracking-tight">
            Global Design &amp;{' '}
            <span className="font-kage lowercase italic font-extrabold text-[#0284C7] tracking-normal">
              navigation
            </span>
          </h1>
          <p className="text-sm text-body mt-2">
            Control brand colors, typography pairings, spacing tokens, announcement bar, header/footer links, and sitewide SEO defaults.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleResetDefaults}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-slate-200 bg-white hover:border-[#0284C7] text-xs font-bold text-body hover:text-heading cursor-pointer min-h-[44px]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Defaults</span>
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="inline-flex items-center gap-2 pl-5 pr-4 py-2.5 rounded-full bg-[#CEFB3D] hover:bg-[#BEF264] text-heading text-sm font-extrabold shadow-sm disabled:opacity-50 cursor-pointer min-h-[44px]"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin text-[#075985]" /> : <Save className="w-4 h-4 text-[#075985]" />}
            <span>Save &amp; Publish Live</span>
          </button>
        </div>
      </div>

      {savedNotice && (
        <div className="flex items-center gap-2 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold">
          <Check className="w-4 h-4 shrink-0" />
          <span>{savedNotice}</span>
        </div>
      )}

      {error && (
        <div role="alert" className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Brand Color Palette */}
        <section className="bg-white border border-slate-200/90 rounded-3xl p-6 space-y-4">
          <h2 className="font-krisha text-2xl text-heading tracking-wide flex items-center gap-2">
            <Palette className="w-5 h-5 text-[#0284C7]" />
            <span>Approved Brand Color Tokens</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(Object.values(APPROVED_PALETTES) as Array<(typeof APPROVED_PALETTES)[PaletteId]>).map(
              (pal) => {
                const active = settings.theme.paletteId === pal.id;
                return (
                  <button
                    key={pal.id}
                    type="button"
                    onClick={() =>
                      setSettings((s) => ({ ...s, theme: { ...s.theme, paletteId: pal.id } }))
                    }
                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                      active
                        ? 'border-[#0284C7] bg-[#F4F9FD] ring-2 ring-[#0284C7]/20'
                        : 'border-slate-200 hover:border-[#0284C7]/40'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 mb-2">
                      <span className="w-5 h-5 rounded-full border border-black/10" style={{ backgroundColor: pal.primary }} />
                      <span className="w-5 h-5 rounded-full border border-black/10" style={{ backgroundColor: pal.accent }} />
                      <span className="w-5 h-5 rounded-full border border-black/10" style={{ backgroundColor: pal.lime }} />
                      <span className="w-5 h-5 rounded-full border border-black/10" style={{ backgroundColor: pal.surfaceSecondary }} />
                    </div>
                    <p className="text-xs font-bold text-heading">{pal.label}</p>
                  </button>
                );
              }
            )}
          </div>
        </section>

        {/* Typography & Layout Tokens */}
        <section className="bg-white border border-slate-200/90 rounded-3xl p-6 space-y-4">
          <h2 className="font-krisha text-2xl text-heading tracking-wide flex items-center gap-2">
            <Type className="w-5 h-5 text-[#0284C7]" />
            <span>Typography &amp; Layout Scale</span>
          </h2>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-heading mb-1">Font Pairing</label>
              <select
                value={settings.theme.fontPairingId}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    theme: { ...s.theme, fontPairingId: e.target.value as FontPairingId },
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 bg-[#F4F9FD] text-sm text-heading"
              >
                {Object.values(FONT_PAIRINGS).map((pair) => (
                  <option key={pair.id} value={pair.id}>
                    {pair.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-heading mb-1">Container</label>
                <select
                  value={settings.theme.containerWidth}
                  onChange={(e) =>
                    setSettings((s) => ({
                      ...s,
                      theme: { ...s.theme, containerWidth: e.target.value as ContainerWidthId },
                    }))
                  }
                  className="w-full px-3 py-2 rounded-2xl border border-slate-200 bg-[#F4F9FD] text-xs text-heading"
                >
                  <option value="1120px">1120px</option>
                  <option value="1280px">1280px (Default)</option>
                  <option value="1400px">1400px</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-heading mb-1">Buttons</label>
                <select
                  value={settings.theme.buttonStyle}
                  onChange={(e) =>
                    setSettings((s) => ({
                      ...s,
                      theme: { ...s.theme, buttonStyle: e.target.value as ButtonStyleId },
                    }))
                  }
                  className="w-full px-3 py-2 rounded-2xl border border-slate-200 bg-[#F4F9FD] text-xs text-heading"
                >
                  <option value="pill">Pill</option>
                  <option value="rounded">Rounded</option>
                  <option value="sharp">Crisp</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-heading mb-1">Spacing</label>
                <select
                  value={settings.theme.spacingScale}
                  onChange={(e) =>
                    setSettings((s) => ({
                      ...s,
                      theme: { ...s.theme, spacingScale: e.target.value as SpacingScaleId },
                    }))
                  }
                  className="w-full px-3 py-2 rounded-2xl border border-slate-200 bg-[#F4F9FD] text-xs text-heading"
                >
                  <option value="compact">Compact</option>
                  <option value="balanced">Balanced</option>
                  <option value="airy">Airy</option>
                </select>
              </div>
            </div>
          </div>
        </section>

        {/* Global Announcement Bar */}
        <section className="bg-white border border-slate-200/90 rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-krisha text-2xl text-heading tracking-wide flex items-center gap-2">
              <Megaphone className="w-5 h-5 text-[#0284C7]" />
              <span>Global Announcement Bar</span>
            </h2>
            <label className="inline-flex items-center gap-2 text-xs font-bold text-heading cursor-pointer">
              <input
                type="checkbox"
                checked={settings.announcement.enabled}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    announcement: { ...s.announcement, enabled: e.target.checked },
                  }))
                }
                className="w-4 h-4 accent-[#0284C7]"
              />
              <span>Show sitewide</span>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-heading mb-1">Badge Label</label>
              <input
                type="text"
                value={settings.announcement.badge}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    announcement: { ...s.announcement, badge: e.target.value },
                  }))
                }
                className="w-full px-3.5 py-2 rounded-2xl border border-slate-200 bg-[#F4F9FD] text-xs text-heading"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-heading mb-1">Banner Style</label>
              <select
                value={settings.announcement.variant}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    announcement: {
                      ...s.announcement,
                      variant: e.target.value as 'lime' | 'cobalt' | 'dark',
                    },
                  }))
                }
                className="w-full px-3.5 py-2 rounded-2xl border border-slate-200 bg-[#F4F9FD] text-xs text-heading"
              >
                <option value="lime">Acid Lime</option>
                <option value="cobalt">Ocean Cobalt</option>
                <option value="dark">Deep Coastal</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-heading mb-1">Message</label>
            <input
              type="text"
              value={settings.announcement.text}
              onChange={(e) =>
                setSettings((s) => ({
                  ...s,
                  announcement: { ...s.announcement, text: e.target.value },
                }))
              }
              className="w-full px-3.5 py-2 rounded-2xl border border-slate-200 bg-[#F4F9FD] text-xs text-heading"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-heading mb-1">Action Text</label>
              <input
                type="text"
                value={settings.announcement.ctaLabel}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    announcement: { ...s.announcement, ctaLabel: e.target.value },
                  }))
                }
                className="w-full px-3.5 py-2 rounded-2xl border border-slate-200 bg-[#F4F9FD] text-xs text-heading"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-heading mb-1">Action Route</label>
              <input
                type="text"
                value={settings.announcement.ctaHref}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    announcement: { ...s.announcement, ctaHref: e.target.value },
                  }))
                }
                className="w-full px-3.5 py-2 rounded-2xl border border-slate-200 bg-[#F4F9FD] text-xs font-mono text-heading"
              />
            </div>
          </div>
        </section>

        {/* Global Navbar */}
        <section className="bg-white border border-slate-200/90 rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-krisha text-2xl text-heading tracking-wide flex items-center gap-2">
              <Layout className="w-5 h-5 text-[#0284C7]" />
              <span>Navbar Links &amp; Primary CTA</span>
            </h2>
            <button
              type="button"
              onClick={() =>
                setSettings((s) => ({
                  ...s,
                  navigation: {
                    ...s.navigation,
                    links: [...s.navigation.links, { name: 'New Link', href: '/services' }],
                  },
                }))
              }
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#F4F9FD] hover:bg-[#E0F2FE] text-xs font-bold text-[#0284C7] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Link</span>
            </button>
          </div>

          <div className="space-y-2">
            {settings.navigation.links.map((link, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={link.name}
                  onChange={(e) => {
                    const next = [...settings.navigation.links];
                    next[idx] = { ...next[idx], name: e.target.value };
                    setSettings((s) => ({
                      ...s,
                      navigation: { ...s.navigation, links: next },
                    }));
                  }}
                  placeholder="Label"
                  className="flex-1 px-3.5 py-2 rounded-2xl border border-slate-200 bg-[#F4F9FD] text-xs text-heading"
                />
                <input
                  type="text"
                  value={link.href}
                  onChange={(e) => {
                    const next = [...settings.navigation.links];
                    next[idx] = { ...next[idx], href: e.target.value };
                    setSettings((s) => ({
                      ...s,
                      navigation: { ...s.navigation, links: next },
                    }));
                  }}
                  placeholder="/path"
                  className="flex-1 px-3.5 py-2 rounded-2xl border border-slate-200 bg-[#F4F9FD] text-xs font-mono text-heading"
                />
                <button
                  type="button"
                  onClick={() => {
                    const next = settings.navigation.links.filter((_, i) => i !== idx);
                    setSettings((s) => ({
                      ...s,
                      navigation: { ...s.navigation, links: next },
                    }));
                  }}
                  className="p-2 rounded-full text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                  aria-label="Remove nav link"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200">
            <div>
              <label className="block text-xs font-bold text-heading mb-1">Header CTA Label</label>
              <input
                type="text"
                value={settings.navigation.ctaLabel}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    navigation: { ...s.navigation, ctaLabel: e.target.value },
                  }))
                }
                className="w-full px-3.5 py-2 rounded-2xl border border-slate-200 bg-[#F4F9FD] text-xs text-heading"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-heading mb-1">Header CTA Link</label>
              <input
                type="text"
                value={settings.navigation.ctaHref}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    navigation: { ...s.navigation, ctaHref: e.target.value },
                  }))
                }
                className="w-full px-3.5 py-2 rounded-2xl border border-slate-200 bg-[#F4F9FD] text-xs font-mono text-heading"
              />
            </div>
          </div>
        </section>

        {/* Footer Content & Columns */}
        <section className="bg-white border border-slate-200/90 rounded-3xl p-6 space-y-4 lg:col-span-2">
          <h2 className="font-krisha text-2xl text-heading tracking-wide flex items-center gap-2">
            <Columns3 className="w-5 h-5 text-[#0284C7]" />
            <span>Footer Copy &amp; Columns</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-heading mb-1">Footer Studio Summary</label>
              <textarea
                rows={2}
                value={settings.navigation.footerDescription}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    navigation: { ...s.navigation, footerDescription: e.target.value },
                  }))
                }
                className="w-full px-3.5 py-2 rounded-2xl border border-slate-200 bg-[#F4F9FD] text-xs text-heading"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-heading mb-1">Copyright Line (after © Year)</label>
              <input
                type="text"
                value={settings.navigation.copyrightText}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    navigation: { ...s.navigation, copyrightText: e.target.value },
                  }))
                }
                className="w-full px-3.5 py-2 rounded-2xl border border-slate-200 bg-[#F4F9FD] text-xs text-heading"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            {settings.navigation.footerColumns.map((col, colIdx) => (
              <div key={colIdx} className="p-4 rounded-2xl bg-[#F4F9FD] border border-slate-200/80 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <input
                    type="text"
                    value={col.title}
                    onChange={(e) => {
                      const nextCols = [...settings.navigation.footerColumns];
                      nextCols[colIdx] = { ...nextCols[colIdx], title: e.target.value };
                      setSettings((s) => ({
                        ...s,
                        navigation: { ...s.navigation, footerColumns: nextCols },
                      }));
                    }}
                    className="flex-1 px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-bold text-heading"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const nextCols = [...settings.navigation.footerColumns];
                      nextCols[colIdx] = {
                        ...nextCols[colIdx],
                        links: [...nextCols[colIdx].links, { name: 'New Link', href: '/' }],
                      };
                      setSettings((s) => ({
                        ...s,
                        navigation: { ...s.navigation, footerColumns: nextCols },
                      }));
                    }}
                    className="p-1.5 rounded-full bg-white border border-slate-200 text-[#0284C7] hover:border-[#0284C7] cursor-pointer"
                    title="Add link to column"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="space-y-1.5">
                  {col.links.map((item, linkIdx) => (
                    <div key={linkIdx} className="flex items-center gap-1.5">
                      <input
                        type="text"
                        value={item.name}
                        onChange={(e) => {
                          const nextCols = [...settings.navigation.footerColumns];
                          const links = [...nextCols[colIdx].links];
                          links[linkIdx] = { ...links[linkIdx], name: e.target.value };
                          nextCols[colIdx] = { ...nextCols[colIdx], links };
                          setSettings((s) => ({
                            ...s,
                            navigation: { ...s.navigation, footerColumns: nextCols },
                          }));
                        }}
                        className="w-1/2 px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white text-[11px] text-heading"
                      />
                      <input
                        type="text"
                        value={item.href}
                        onChange={(e) => {
                          const nextCols = [...settings.navigation.footerColumns];
                          const links = [...nextCols[colIdx].links];
                          links[linkIdx] = { ...links[linkIdx], href: e.target.value };
                          nextCols[colIdx] = { ...nextCols[colIdx], links };
                          setSettings((s) => ({
                            ...s,
                            navigation: { ...s.navigation, footerColumns: nextCols },
                          }));
                        }}
                        className="w-1/2 px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white text-[11px] font-mono text-heading"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const nextCols = [...settings.navigation.footerColumns];
                          nextCols[colIdx] = {
                            ...nextCols[colIdx],
                            links: nextCols[colIdx].links.filter((_, i) => i !== linkIdx),
                          };
                          setSettings((s) => ({
                            ...s,
                            navigation: { ...s.navigation, footerColumns: nextCols },
                          }));
                        }}
                        className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                        aria-label="Remove footer link"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Global SEO Defaults */}
        <section className="bg-white border border-slate-200/90 rounded-3xl p-6 space-y-4 lg:col-span-2">
          <h2 className="font-krisha text-2xl text-heading tracking-wide flex items-center gap-2">
            <Globe className="w-5 h-5 text-[#0284C7]" />
            <span>Global SEO Defaults</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-heading mb-1">Site Name</label>
              <input
                type="text"
                value={settings.seoDefaults.siteName}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    seoDefaults: { ...s.seoDefaults, siteName: e.target.value },
                  }))
                }
                className="w-full px-3.5 py-2 rounded-2xl border border-slate-200 bg-[#F4F9FD] text-xs text-heading"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-heading mb-1">Title Template</label>
              <input
                type="text"
                value={settings.seoDefaults.titleTemplate}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    seoDefaults: { ...s.seoDefaults, titleTemplate: e.target.value },
                  }))
                }
                className="w-full px-3.5 py-2 rounded-2xl border border-slate-200 bg-[#F4F9FD] text-xs font-mono text-heading"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-heading mb-1">Canonical Base URL</label>
              <input
                type="url"
                value={settings.seoDefaults.canonicalBase}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    seoDefaults: { ...s.seoDefaults, canonicalBase: e.target.value },
                  }))
                }
                className="w-full px-3.5 py-2 rounded-2xl border border-slate-200 bg-[#F4F9FD] text-xs font-mono text-heading"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-heading mb-1">Default Meta Description</label>
              <textarea
                rows={2}
                value={settings.seoDefaults.defaultDescription}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    seoDefaults: { ...s.seoDefaults, defaultDescription: e.target.value },
                  }))
                }
                className="w-full px-3.5 py-2 rounded-2xl border border-slate-200 bg-[#F4F9FD] text-xs text-heading"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-heading mb-1">Default OpenGraph Image</label>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={settings.seoDefaults.defaultOgImage}
                  onChange={(e) =>
                    setSettings((s) => ({
                      ...s,
                      seoDefaults: { ...s.seoDefaults, defaultOgImage: e.target.value },
                    }))
                  }
                  className="flex-1 px-3.5 py-2 rounded-2xl border border-slate-200 bg-[#F4F9FD] text-xs font-mono text-heading"
                />
                <button
                  type="button"
                  onClick={() => setOgPickerOpen(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-slate-200 bg-white hover:border-[#0284C7] text-xs font-bold text-heading cursor-pointer shrink-0"
                >
                  <ImageIcon className="w-3.5 h-3.5 text-[#0284C7]" />
                  <span>Pick</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>

      <MediaPickerModal
        isOpen={ogPickerOpen}
        onClose={() => setOgPickerOpen(false)}
        onSelect={(asset) =>
          setSettings((s) => ({
            ...s,
            seoDefaults: { ...s.seoDefaults, defaultOgImage: asset.url },
          }))
        }
      />
    </div>
  );
}
