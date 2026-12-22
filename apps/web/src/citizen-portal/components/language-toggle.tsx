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
      className="flex h-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white px-3 text-sm font-bold text-slate-600 hover:border-blue-400 hover:text-slate-900"
    >
      {english ? 'ខ្មែរ' : 'English'}
    </button>
  );
}
