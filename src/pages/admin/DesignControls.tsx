import { useEffect, useState } from 'react';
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

export default function DesignControls() {
  const [settings, setSettings] = useState<GlobalSiteSettings>(DEFAULT_GLOBAL_SETTINGS);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    return subscribeGlobalSettings(setSettings);
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setError('');
    setSavedNotice('');
    try {
      await saveGlobalSiteSettings(settings);
      setSavedNotice('Global theme & navigation published live across all pages.');
      setTimeout(() => setSavedNotice(''), 3500);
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-heading tracking-tight">
            Global Design & Navigation
          </h1>
          <p className="text-sm text-body mt-1">
            Control brand colors, typography pairings, spacing tokens, announcement bar, and header/footer links in real time.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleResetDefaults}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-border bg-surface hover:bg-surface-secondary text-xs font-semibold text-body hover:text-heading cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Defaults
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-sm font-semibold shadow-sm disabled:opacity-50 cursor-pointer"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save & Publish Live
          </button>
        </div>
      </div>

      {savedNotice && (
        <div className="flex items-center gap-2 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium">
          <Check className="w-4 h-4 shrink-0" />
          {savedNotice}
        </div>
      )}

      {error && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Brand Color Palette */}
        <section className="bg-surface border border-border rounded-3xl p-6 space-y-4">
          <h2 className="text-base font-bold text-heading flex items-center gap-2">
            <Palette className="w-4 h-4 text-primary" />
            Approved Brand Color Tokens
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
                        ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
                        : 'border-border hover:border-primary/40'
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
        <section className="bg-surface border border-border rounded-3xl p-6 space-y-4">
          <h2 className="text-base font-bold text-heading flex items-center gap-2">
            <Type className="w-4 h-4 text-primary" />
            Typography & Layout Scale
          </h2>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-heading mb-1">Font Pairing</label>
              <select
                value={settings.theme.fontPairingId}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    theme: { ...s.theme, fontPairingId: e.target.value as FontPairingId },
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-surface-secondary text-sm text-heading"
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
                <label className="block text-xs font-semibold text-heading mb-1">Container</label>
                <select
                  value={settings.theme.containerWidth}
                  onChange={(e) =>
                    setSettings((s) => ({
                      ...s,
                      theme: { ...s.theme, containerWidth: e.target.value as ContainerWidthId },
                    }))
                  }
                  className="w-full px-3 py-2 rounded-xl border border-border bg-surface-secondary text-xs text-heading"
                >
                  <option value="1120px">1120px</option>
                  <option value="1280px">1280px (Default)</option>
                  <option value="1400px">1400px</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-heading mb-1">Buttons</label>
                <select
                  value={settings.theme.buttonStyle}
                  onChange={(e) =>
                    setSettings((s) => ({
                      ...s,
                      theme: { ...s.theme, buttonStyle: e.target.value as ButtonStyleId },
                    }))
                  }
                  className="w-full px-3 py-2 rounded-xl border border-border bg-surface-secondary text-xs text-heading"
                >
                  <option value="pill">Pill</option>
                  <option value="rounded">Rounded</option>
                  <option value="sharp">Crisp</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-heading mb-1">Spacing</label>
                <select
                  value={settings.theme.spacingScale}
                  onChange={(e) =>
                    setSettings((s) => ({
                      ...s,
                      theme: { ...s.theme, spacingScale: e.target.value as SpacingScaleId },
                    }))
                  }
                  className="w-full px-3 py-2 rounded-xl border border-border bg-surface-secondary text-xs text-heading"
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
        <section className="bg-surface border border-border rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-heading flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-primary" />
              Global Announcement Bar
            </h2>
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-heading cursor-pointer">
              <input
                type="checkbox"
                checked={settings.announcement.enabled}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    announcement: { ...s.announcement, enabled: e.target.checked },
                  }))
                }
                className="w-4 h-4 accent-primary"
              />
              Show sitewide
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-heading mb-1">Badge Label</label>
              <input
                type="text"
                value={settings.announcement.badge}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    announcement: { ...s.announcement, badge: e.target.value },
                  }))
                }
                className="w-full px-3 py-2 rounded-xl border border-border bg-surface-secondary text-xs text-heading"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-heading mb-1">Banner Style</label>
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
                className="w-full px-3 py-2 rounded-xl border border-border bg-surface-secondary text-xs text-heading"
              >
                <option value="lime">Acid Lime</option>
                <option value="cobalt">Ocean Cobalt</option>
                <option value="dark">Deep Coastal</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-heading mb-1">Message</label>
            <input
              type="text"
              value={settings.announcement.text}
              onChange={(e) =>
                setSettings((s) => ({
                  ...s,
                  announcement: { ...s.announcement, text: e.target.value },
                }))
              }
              className="w-full px-3 py-2 rounded-xl border border-border bg-surface-secondary text-xs text-heading"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-heading mb-1">Action Text</label>
              <input
                type="text"
                value={settings.announcement.ctaLabel}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    announcement: { ...s.announcement, ctaLabel: e.target.value },
                  }))
                }
                className="w-full px-3 py-2 rounded-xl border border-border bg-surface-secondary text-xs text-heading"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-heading mb-1">Action Route</label>
              <input
                type="text"
                value={settings.announcement.ctaHref}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    announcement: { ...s.announcement, ctaHref: e.target.value },
                  }))
                }
                className="w-full px-3 py-2 rounded-xl border border-border bg-surface-secondary text-xs font-mono text-heading"
              />
            </div>
          </div>
        </section>

        {/* Global Navbar & Footer */}
        <section className="bg-surface border border-border rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-heading flex items-center gap-2">
              <Layout className="w-4 h-4 text-primary" />
              Navbar Links & Primary CTA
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
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-surface-secondary hover:bg-primary/10 text-xs font-semibold text-primary cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Link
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
                  className="flex-1 px-3 py-2 rounded-xl border border-border bg-surface-secondary text-xs text-heading"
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
                  className="flex-1 px-3 py-2 rounded-xl border border-border bg-surface-secondary text-xs font-mono text-heading"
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
                  className="p-2 rounded-lg text-muted hover:text-red-600 cursor-pointer"
                  aria-label="Remove nav link"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-border">
            <div>
              <label className="block text-xs font-semibold text-heading mb-1">Header CTA Label</label>
              <input
                type="text"
                value={settings.navigation.ctaLabel}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    navigation: { ...s.navigation, ctaLabel: e.target.value },
                  }))
                }
                className="w-full px-3 py-2 rounded-xl border border-border bg-surface-secondary text-xs text-heading"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-heading mb-1">Header CTA Link</label>
              <input
                type="text"
                value={settings.navigation.ctaHref}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    navigation: { ...s.navigation, ctaHref: e.target.value },
                  }))
                }
                className="w-full px-3 py-2 rounded-xl border border-border bg-surface-secondary text-xs font-mono text-heading"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-heading mb-1">Footer Studio Summary</label>
            <textarea
              rows={2}
              value={settings.navigation.footerDescription}
              onChange={(e) =>
                setSettings((s) => ({
                  ...s,
                  navigation: { ...s.navigation, footerDescription: e.target.value },
                }))
              }
              className="w-full px-3 py-2 rounded-xl border border-border bg-surface-secondary text-xs text-heading"
            />
          </div>
        </section>
      </div>
    </div>
  );
}
