import { TRANSLATORS, type Translator } from './translate';

const DAY = {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'Asia/Phnom_Penh',
} as const;
const dayFormatter = new Intl.DateTimeFormat('en-GB', DAY);
const timeFormatter = new Intl.DateTimeFormat('en-GB', {
  ...DAY,
  hour: '2-digit',
  minute: '2-digit',
});

// Some browsers ship without Khmer month names, so they are listed here.
const KH_MONTHS: Record<string, string> = {
  Jan: 'មករា',
  Feb: 'កុម្ភៈ',
  Mar: 'មីនា',
  Apr: 'មេសា',
  May: 'ឧសភា',
  Jun: 'មិថុនា',
  Jul: 'កក្កដា',
  Aug: 'សីហា',
  Sep: 'កញ្ញា',
  Sept: 'កញ្ញា',
  Oct: 'តុលា',
  Nov: 'វិច្ឆិកា',
  Dec: 'ធ្នូ',
};

function format(formatter: Intl.DateTimeFormat, iso: string, { language, t }: Translator): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return t('Unknown date');
  if (language === 'EN') return formatter.format(date);
  return formatter
    .formatToParts(date)
    .map(({ type, value }) => (type === 'month' ? (KH_MONTHS[value] ?? value) : value))
    .join('');
}

/** Formats a UTC ISO timestamp in Cambodia time. */
export function formatDate(iso: string, translator: Translator = TRANSLATORS.EN): string {
  return format(timeFormatter, iso, translator);
}

/** Like `formatDate`, but without the time. */
export function formatDay(iso: string, translator: Translator = TRANSLATORS.EN): string {
  return format(dayFormatter, iso, translator);
}
