import { buildNotifications, buildTimeline, toMapMarkers } from '@/citizen-portal/lib/report-utils';
import type { CitizenReport } from '@/citizen-portal/types/report.types';

const report: CitizenReport = {
  id: 'report-1',
  category: 'FLOOD',
  description: 'Water is covering the road.',
  status: 'ASSIGNED',
  latitude: 11.5,
  longitude: 104.9,
  locationText: null,
  createdAt: '2026-12-01T00:00:00.000Z',
  updatedAt: '2026-12-02T00:00:00.000Z',
};

describe('buildTimeline', () => {
  it('works without a history, showing only known times', () => {
    expect(buildTimeline(report).map(({ status, state, at }) => [status, state, at])).toEqual([
      ['SUBMITTED', 'done', report.createdAt],
      ['VERIFIED', 'done', undefined],
      ['ASSIGNED', 'current', report.updatedAt],
      ['IN_PROGRESS', 'upcoming', undefined],
      ['RESOLVED', 'upcoming', undefined],
    ]);
  });

  it('ends at rejection and keeps the reason', () => {
    const steps = buildTimeline({
      ...report,
      status: 'REJECTED',
      history: [{ status: 'REJECTED', at: report.updatedAt, note: 'Duplicate report.' }],
    });
    expect(steps.map(({ status }) => status)).toEqual(['SUBMITTED', 'REJECTED']);
    expect(steps[1]?.note).toBe('Duplicate report.');
  });
});

describe('buildNotifications', () => {
  it('skips new reports and becomes unread again when the status changes', () => {
    const submitted: CitizenReport = { ...report, id: 'report-2', status: 'SUBMITTED' };
    const read = ['report-1:ASSIGNED'];
    const [first, ...rest] = buildNotifications([report, submitted], read);
    expect(first).toMatchObject({ reportId: 'report-1', unread: false });
    expect(rest).toHaveLength(0);

    const [changed] = buildNotifications([{ ...report, status: 'RESOLVED' }], read);
    expect(changed?.unread).toBe(true);
  });

  it('lists area alerts with report updates, newest first', () => {
    const alert = {
      id: 'alert',
      badge: 'Weather Advisory' as const,
      severity: 'warning' as const,
      title: 'Heavy rain',
      message: 'Streets may flood.',
      at: '2026-12-03T00:00:00.000Z',
    };
    const ids = buildNotifications([report], [], [alert]).map(({ id }) => id);
    expect(ids).toEqual(['alert', 'report-1:ASSIGNED']);
  });
});

describe('toMapMarkers', () => {
  it('leaves out reports without coordinates but keeps zero', () => {
    const markers = toMapMarkers([
      { ...report, id: 'zero', latitude: 0, longitude: 0 },
      { ...report, id: 'none', latitude: null, longitude: null },
    ]);
    expect(markers.map(({ id }) => id)).toEqual(['zero']);
  });
});
