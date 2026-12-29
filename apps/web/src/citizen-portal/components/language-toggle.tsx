'use client';

import { useSettings } from '../hooks/use-settings';

/** Shows the language the citizen can switch to. */
export function LanguageToggle() {
  const { settings, update } = useSettings();
  const english = settings.language === 'EN';

  return (
    <button
      type="button"
      onClick={() => update({ language: english ? 'KH' : 'EN' })}
      lang={english ? 'km' : 'en'}
      className="flex h-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-600 transition-colors hover:border-slate-400 hover:text-slate-900"
    >
      {english ? 'ខ្មែរ' : 'English'}
    </button>
  );
}
