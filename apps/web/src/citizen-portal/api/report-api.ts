import type { PaginatedResponse } from '@communityshield/contracts';

import { apiRequest } from '@/shared/lib/api/client';
import { mockReports } from '../lib/mock-data';
import type { AttachmentView, CitizenReport, DemoDetails, NewReport } from '../types/report.types';

// The incident endpoints in docs/api.md are not implemented in the API yet, so
// the portal runs on demonstration data that resets on reload. Set
// NEXT_PUBLIC_CITIZEN_USE_MOCK=false to call the real API through /api/v1.
export const USE_MOCK = process.env.NEXT_PUBLIC_CITIZEN_USE_MOCK !== 'false';

const PAGE_SIZE = 100;

let mockStore: CitizenReport[] = structuredClone(mockReports);

function newestFirst(reports: CitizenReport[]): CitizenReport[] {
  return [...reports].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/** The API returns only the signed-in citizen's own reports. */
export async function fetchReports(): Promise<CitizenReport[]> {
  if (USE_MOCK) return newestFirst(mockStore);

  const reports: CitizenReport[] = [];
  for (let page = 1; ; page += 1) {
    const response = await apiRequest<PaginatedResponse<CitizenReport>>(
      `/incidents?page=${page}&pageSize=${PAGE_SIZE}`,
    );
    reports.push(...response.items);
    if (response.items.length === 0 || reports.length >= response.total) break;
  }
  return newestFirst(reports);
}

export async function fetchReport(id: string): Promise<CitizenReport> {
  if (USE_MOCK) {
    const report = mockStore.find((item) => item.id === id);
    if (!report) throw new Error('This report was not found.');
    return report;
  }
  return apiRequest<CitizenReport>(`/incidents/${encodeURIComponent(id)}`);
}

/** The API rejects unknown fields, so `demoDetails` is kept in demo mode only. */
export async function createReport(
  input: NewReport,
  demoDetails: DemoDetails,
): Promise<CitizenReport> {
  if (USE_MOCK) {
    const now = new Date().toISOString();
    const report: CitizenReport = {
      ...demoDetails,
      id: crypto.randomUUID(),
      category: input.category,
      description: input.description,
      status: 'SUBMITTED',
      latitude: input.latitude ?? null,
      longitude: input.longitude ?? null,
      locationText: input.locationText ?? null,
      createdAt: now,
      updatedAt: now,
      history: [{ status: 'SUBMITTED', at: now }],
    };
    mockStore = [report, ...mockStore];
    return report;
  }
  return apiRequest<CitizenReport>('/incidents', { method: 'POST', body: JSON.stringify(input) });
}

export function addMockAttachment(reportId: string, attachment: AttachmentView): void {
  mockStore = mockStore.map((report) =>
    report.id === reportId
      ? { ...report, attachments: [...(report.attachments ?? []), attachment] }
      : report,
  );
}
