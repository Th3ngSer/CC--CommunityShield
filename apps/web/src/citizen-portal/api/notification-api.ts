// Which updates were read is kept on this device only, because the API has no
// notification endpoint. It stores report IDs and statuses, not report details.
const STORAGE_KEY = 'communityshield.citizen.read-updates';

export function loadReadIds(): string[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    return Array.isArray(stored) ? stored.filter((id) => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

export function saveReadIds(ids: string[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Storage can be blocked; updates then show as unread after a reload.
  }
}
