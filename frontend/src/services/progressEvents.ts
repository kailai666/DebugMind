export const PROGRESS_UPDATED_EVENT = 'debugmind:progress-updated';

export function notifyProgressUpdated(): void {
  window.dispatchEvent(new Event(PROGRESS_UPDATED_EVENT));
}
