import { formatDate, formatDay } from '@/citizen-portal/lib/format-date';
import {
  mockReports,
  sampleAlerts,
  sampleRegionalStatus,
  sampleWarning,
  sampleZones,
} from '@/citizen-portal/lib/mock-data';
import { buildNotifications } from '@/citizen-portal/lib/report-utils';
import { TRANSLATORS } from '@/citizen-portal/lib/translate';
import {
  KH_DISTRICTS,
  KH_ERRORS,
  KH_MESSAGES,
  KH_SAMPLES,
} from '@/citizen-portal/lib/translations';
import { validatePhoto, validateReport } from '@/citizen-portal/lib/validation';

const { EN, KH } = TRANSLATORS;
const placeholders = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();

describe('Khmer text', () => {
  const entries = Object.entries({ ...KH_MESSAGES, ...KH_ERRORS, ...KH_DISTRICTS });

  it.each(entries)('translates "%s" and keeps its placeholders', (english, khmer) => {
    expect(khmer).toMatch(/[\u1780-\u17FF]/);
    expect(placeholders(khmer)).toEqual(placeholders(english));
  });

  it('covers all sample data', () => {
    const texts = [
      ...Object.values(sampleWarning),
      ...sampleRegionalStatus.flatMap(({ label, value, note }) => [label, value, note]),
      ...sampleZones.flatMap(({ title, metricLabel, description }) => [
        title,
        metricLabel,
        description,
      ]),
      ...sampleAlerts.flatMap(({ title, message }) => [title, message]),
      ...mockReports.flatMap(({ description, locationText, history }) => [
        description,
        locationText,
        ...(history ?? []).map(({ note }) => note),
      ]),
    ].filter((text) => typeof text === 'string');
    expect(texts.filter((text) => !(text in KH_SAMPLES))).toEqual([]);
  });

  it('covers every form error', async () => {
    const blank = {
      type: 'Flash Flood' as const,
      urgency: 'Moderate' as const,
      description: '',
      district: '',
      landmark: '',
      latitude: '',
      longitude: '',
    };
    const long = { description: 'a'.repeat(2001), landmark: 'a'.repeat(256) };
    const messages = [
      ...Object.values(validateReport(blank).errors ?? {}),
      ...Object.values(
        validateReport({ ...blank, ...long, latitude: 'x', longitude: 'x' }).errors ?? {},
      ),
      await validatePhoto(new Blob([])),
      await validatePhoto(new Blob([new Uint8Array(5 * 1024 * 1024 + 1)])),
    ];
    expect(messages).toHaveLength(8);
    expect(messages.filter((message) => !message || !(message in KH_ERRORS))).toEqual([]);
  });
});

describe('translators', () => {
  it('fills in values in both languages', () => {
    expect(EN.t('{count} unread notifications', { count: 4 })).toBe('4 unread notifications');
    expect(KH.t('{count} unread notifications', { count: 4 })).toBe('ការជូនដំណឹងមិនទាន់អាន 4');
  });

  it('keeps text a citizen typed and translates only the chosen district', () => {
    expect(KH.sample('My own words')).toBe('My own words');
    expect(KH.place('Near the bridge, Ta Khmau, Kandal')).toBe('Near the bridge, តាខ្មៅ, កណ្តាល');
    expect(EN.place('Near the bridge, Ta Khmau, Kandal')).toBe('Near the bridge, Ta Khmau, Kandal');
  });

  it('shows a general message for unknown errors in Khmer', () => {
    expect(KH.error('API request failed with status 500')).toBe(
      KH_ERRORS['Something went wrong. Try again.'],
    );
  });

  it('formats dates and notifications in Khmer', () => {
    expect(formatDate('2026-12-18T03:20:00.000Z', KH)).toBe('18 ធ្នូ 2026, 10:20');
    expect(formatDay('2026-12-18T20:20:00.000Z', KH)).toBe('19 ធ្នូ 2026');
    const items = buildNotifications(mockReports, [], sampleAlerts, KH);
    expect(items).toHaveLength(5);
    for (const { title, message } of items) expect(title + message).not.toMatch(/[a-z]/i);
  });
});
