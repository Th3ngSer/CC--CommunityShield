import { KH_DISTRICTS, KH_ERRORS, KH_MESSAGES, KH_SAMPLES, UNKNOWN_ERROR } from './translations';

export type Language = 'EN' | 'KH';
/** English app text that has a Khmer version. */
export type Message = keyof typeof KH_MESSAGES;

type Params = Record<string, string | number>;

export interface Translator {
  language: Language;
  /** App text. `{name}` in the text is replaced by `params.name`. */
  t: (message: Message, params?: Params) => string;
  /** An error message. Unknown ones become a general message in Khmer. */
  error: (message: string) => string;
  /** Sample data. Anything a citizen typed is returned unchanged. */
  sample: (text: string) => string;
  /** Like `sample`, but also translates the district added by the report form. */
  place: (text: string) => string;
}

function fill(text: string, params: Params = {}): string {
  return text.replace(/\{(\w+)\}/g, (match, name: string) => String(params[name] ?? match));
}

const english: Translator = {
  language: 'EN',
  t: fill,
  error: (message) => message,
  sample: (text) => text,
  place: (text) => text,
};

const khmer: Translator = {
  language: 'KH',
  t: (message, params) => fill(KH_MESSAGES[message], params),
  error: (message) => KH_ERRORS[message] ?? KH_ERRORS[UNKNOWN_ERROR] ?? message,
  sample: (text) => KH_SAMPLES[text] ?? text,
  place: (text) => {
    const known = KH_SAMPLES[text];
    if (known) return known;
    const district = Object.keys(KH_DISTRICTS).find((name) => text.endsWith(`, ${name}`));
    return district ? `${text.slice(0, -district.length)}${KH_DISTRICTS[district]}` : text;
  },
};

// One object per language, so it is safe to use as a hook dependency.
export const TRANSLATORS: Record<Language, Translator> = { EN: english, KH: khmer };
