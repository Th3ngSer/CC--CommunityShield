'use client';

import { TRANSLATORS, type Translator } from '../lib/translate';
import { useSettings } from './use-settings';

/** Text in the language the citizen chose. */
export function useTranslation(): Translator {
  return TRANSLATORS[useSettings().settings.language];
}
