import { apiRequest } from '@/shared/lib/api/client';
import type { AttachmentView } from '../types/report.types';
import { addMockAttachment, USE_MOCK } from './report-api';

const mockPhotoUrls = new Map<string, string>();

/** Uploads an optional photo to a report that already exists. */
export async function uploadPhoto(reportId: string, photo: File): Promise<AttachmentView> {
  if (USE_MOCK) {
    const attachment: AttachmentView = {
      id: crypto.randomUUID(),
      contentType: photo.type,
      sizeBytes: photo.size,
      createdAt: new Date().toISOString(),
    };
    mockPhotoUrls.set(attachment.id, URL.createObjectURL(photo));
    addMockAttachment(reportId, attachment);
    return attachment;
  }

  const body = new FormData();
  body.append('photo', photo);
  return apiRequest<AttachmentView>(`/incidents/${encodeURIComponent(reportId)}/attachments`, {
    method: 'POST',
    body,
  });
}

/** Photos are private: the API returns a signed URL that expires quickly. */
export async function fetchPhotoUrl(reportId: string, attachmentId: string): Promise<string> {
  if (USE_MOCK) {
    const url = mockPhotoUrls.get(attachmentId);
    if (!url) throw new Error('The photo is not available.');
    return url;
  }
  const { url } = await apiRequest<{ url: string; expiresAt: string }>(
    `/incidents/${encodeURIComponent(reportId)}/attachments/${encodeURIComponent(attachmentId)}`,
  );
  return url;
}
