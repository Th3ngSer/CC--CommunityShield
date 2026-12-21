import { TRANSLATORS, type Translator } from './translate';

const formatter = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Asia/Phnom_Penh',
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

/** Formats a UTC ISO timestamp in Cambodia time. */
export function formatDate(iso: string, { language, t }: Translator = TRANSLATORS.EN): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return t('Unknown date');
  if (language === 'EN') return formatter.format(date);
  return formatter
    .formatToParts(date)
    .map(({ type, value }) => (type === 'month' ? (KH_MONTHS[value] ?? value) : value))
    .join('');
}
