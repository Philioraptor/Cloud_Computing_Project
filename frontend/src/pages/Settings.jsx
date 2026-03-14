import { useEffect, useState } from 'react';
import { Check, Palette, Settings2, Sparkles } from 'lucide-react';

const STORAGE_KEY = 'ui-preferences';

const defaultPreferences = {
  conciseSummaries: true,
  compactCards: false,
  autoOpenUploads: false,
  accent: 'Slate',
};

const accentOptions = ['Slate', 'Indigo', 'Teal'];

const Settings = () => {
  const [preferences, setPreferences] = useState(() => {
    const storedPreferences = localStorage.getItem(STORAGE_KEY);
    if (storedPreferences) {
      return {
        ...defaultPreferences,
        ...JSON.parse(storedPreferences),
      };
    }
    return defaultPreferences;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
    window.dispatchEvent(new CustomEvent('ui-settings-changed', { detail: preferences }));
  }, [preferences]);

  const togglePreference = (key) => {
    setPreferences((current) => ({
      ...current,
      [key]: !current[key],
    }));
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8 pb-20">
      <section className="surface-card overflow-hidden">
        <div className="flex flex-col gap-6 p-6 sm:p-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <div className="chip border-slate-900 bg-slate-900 text-white">
              <Settings2 className="h-3.5 w-3.5" />
              Product Feel
            </div>
            <div>
              <h1 className="text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
                Tune the app so it feels deliberate.
              </h1>
              <p className="mt-3 max-w-xl text-sm font-medium leading-6 text-slate-500 sm:text-base">
                These controls shape how the workspace looks and how aggressively the AI presents results.
              </p>
            </div>
          </div>

          <div className="rounded-[22px] border border-slate-200 bg-stone-50 px-5 py-4">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">Preview</p>
            <p className="mt-2 text-sm font-semibold text-slate-700">
              {preferences.conciseSummaries ? 'Sharper summaries' : 'Longer summaries'} • {preferences.compactCards ? 'Compact grid' : 'Comfortable grid'}
            </p>
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.4fr_0.9fr]">
        <div className="surface-card p-6 sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-2xl bg-indigo-50 p-3 text-indigo-700">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-xl font-black tracking-tight text-slate-900">Experience Toggles</h2>
              <p className="text-sm font-medium text-slate-500">Small changes, cleaner product feel.</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="toggle-row">
              <div>
                <p className="text-sm font-bold text-slate-900">Prefer concise AI summaries</p>
                <p className="mt-1 text-sm font-medium text-slate-500">Keep generated summaries tighter and easier to scan.</p>
              </div>
              <button
                type="button"
                aria-pressed={preferences.conciseSummaries}
                data-checked={preferences.conciseSummaries}
                onClick={() => togglePreference('conciseSummaries')}
                className="toggle"
              >
                <span className="toggle-thumb" />
              </button>
            </div>

            <div className="toggle-row">
              <div>
                <p className="text-sm font-bold text-slate-900">Compact note cards</p>
                <p className="mt-1 text-sm font-medium text-slate-500">Show more notes on screen with denser spacing.</p>
              </div>
              <button
                type="button"
                aria-pressed={preferences.compactCards}
                data-checked={preferences.compactCards}
                onClick={() => togglePreference('compactCards')}
                className="toggle"
              >
                <span className="toggle-thumb" />
              </button>
            </div>

            <div className="toggle-row">
              <div>
                <p className="text-sm font-bold text-slate-900">Auto-open uploaded notes</p>
                <p className="mt-1 text-sm font-medium text-slate-500">Jump straight into the generated note after upload finishes.</p>
              </div>
              <button
                type="button"
                aria-pressed={preferences.autoOpenUploads}
                data-checked={preferences.autoOpenUploads}
                onClick={() => togglePreference('autoOpenUploads')}
                className="toggle"
              >
                <span className="toggle-thumb" />
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <section className="surface-card p-6 sm:p-8">
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-2xl bg-teal-50 p-3 text-teal-700">
                <Palette className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-black tracking-tight text-slate-900">Accent Tone</h2>
                <p className="text-sm font-medium text-slate-500">Pick the product mood.</p>
              </div>
            </div>

            <div className="grid gap-3">
              {accentOptions.map((accent) => {
                const isActive = preferences.accent === accent;
                return (
                  <button
                    key={accent}
                    type="button"
                    onClick={() => setPreferences((current) => ({ ...current, accent }))}
                    className={`flex items-center justify-between rounded-[20px] border px-4 py-3 text-left transition-colors ${
                      isActive
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <span className="text-sm font-bold">{accent}</span>
                    {isActive ? <Check className="h-4 w-4" /> : <span className="h-4 w-4 rounded-full border border-slate-300" />}
                  </button>
                );
              })}
            </div>
          </section>

          <section className="surface-card p-6 sm:p-8">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">Current setup</p>
            <ul className="mt-4 space-y-3 text-sm font-medium text-slate-600">
              <li className="rounded-2xl bg-stone-50 px-4 py-3">Summary mode: {preferences.conciseSummaries ? 'Concise' : 'Detailed'}</li>
              <li className="rounded-2xl bg-stone-50 px-4 py-3">Card spacing: {preferences.compactCards ? 'Compact' : 'Comfortable'}</li>
              <li className="rounded-2xl bg-stone-50 px-4 py-3">Upload flow: {preferences.autoOpenUploads ? 'Open note after processing' : 'Stay on dashboard'}</li>
            </ul>
          </section>
        </div>
      </section>
    </div>
  );
};

export default Settings;
