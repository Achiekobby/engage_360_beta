import { apiFormRequest, apiRequest } from '../api/request';
import { isAutomationKind } from './automationKinds';

export const MEDIA_SLOTS = ['banner', 'attachment'];

function formatFileSize(bytes) {
  if (!bytes && bytes !== 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Reads a stored file ({ name, link, type, size }) from an API reply into the form fields the
 * preview reads. The reply may be the file itself or the whole setup holding it under its slot,
 * and the spec does not pin the key names, so common spellings are accepted.
 */
export function mediaFieldsFromApi(slot, data) {
  const file = data?.[slot] ?? (data?.name || data?.url || data?.link ? data : null);
  if (!file || typeof file !== 'object') return emptyMediaFields(slot);

  const bytes = Number(file.size ?? file.size_bytes ?? file.file_size) || 0;
  const mime = file.mime_type || file.type || file.file_type || '';

  return {
    [`${slot}Name`]: file.name || file.file_name || file.filename || '',
    [`${slot}PreviewUrl`]: file.url || file.link || file.path || '',
    [`${slot}FileSize`]: formatFileSize(bytes),
    [`${slot}FileBytes`]: bytes,
    ...(slot === 'attachment' ? { attachmentMimeType: mime } : {}),
  };
}

export function emptyMediaFields(slot) {
  return {
    [`${slot}Name`]: '',
    [`${slot}PreviewUrl`]: '',
    [`${slot}FileSize`]: '',
    [`${slot}FileBytes`]: 0,
    ...(slot === 'attachment' ? { attachmentMimeType: '' } : {}),
  };
}

function assertValid(kindId, slot) {
  if (!isAutomationKind(kindId)) throw new Error(`Unknown automation type: ${kindId}`);
  if (!MEDIA_SLOTS.includes(slot)) throw new Error(`Unknown media slot: ${slot}`);
}

export async function uploadAutomationMedia(kindId, slot, file, { token, tokenType } = {}) {
  assertValid(kindId, slot);

  const formData = new FormData();
  formData.append('slot', slot);
  formData.append('file', file);

  const result = await apiFormRequest(`/api/automation/${kindId}/media`, {
    formData,
    token,
    tokenType,
  });

  return mediaFieldsFromApi(slot, result?.data);
}

export async function deleteAutomationMedia(kindId, slot, { token, tokenType } = {}) {
  assertValid(kindId, slot);

  await apiRequest(`/api/automation/${kindId}/media?slot=${slot}`, {
    method: 'DELETE',
    token,
    tokenType,
  });
}
