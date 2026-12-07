import { apiFormRequest, apiRequest } from '../api/request';
import { spacedCustomerGet } from './requestCache';
import { downloadContactTemplate } from '../../utils/contact-import/excelIO';
import {
  isContactUploadInProgress,
  isContactUploadTerminal,
  normalizeContactUploadStatus,
} from '../../utils/contact-import/constants';

export const COLLECTION_UPLOADS_QUERY_KEY = ['collection-uploads', 'records'];
import { appendImportedContacts } from './contacts';

const DEFAULT_UPLOAD_POLL_MS = 15000;
const uploadStatusCache = new Map();
const uploadStatusInFlight = new Map();
const UPLOAD_STATUS_CACHE_MS = 12000;

export function downloadContactsExcelTemplate(columns = []) {
  downloadContactTemplate('engage360-contacts-template.xlsx', columns);
}

/**
 * Build multipart body for POST /api/contacts/upload.
 * columnMapping keys are destination field keys; values are source file headers.
 */
export function buildContactsUploadFormData({ collectionId, file, columnMapping = {} }) {
  const body = new FormData();
  body.append('collection_id', String(collectionId || ''));
  body.append('file', file);

  Object.entries(columnMapping).forEach(([fieldKey, sourceHeader]) => {
    if (!fieldKey || sourceHeader == null || sourceHeader === '') return;
    body.append(`column_mapping[${fieldKey}]`, String(sourceHeader));
  });

  return body;
}

export async function uploadContactsFile(
  { collectionId, file, columnMapping },
  { token, tokenType } = {},
) {
  if (!collectionId) throw new Error('Missing collection id.');
  if (!file) throw new Error('Choose a file to upload.');
  if (!token) throw new Error('Sign in to upload contacts.');

  const mappingEntries = Object.entries(columnMapping || {}).filter(
    ([key, value]) => key && value != null && value !== '',
  );
  if (!mappingEntries.length) {
    throw new Error('Map at least one column before uploading.');
  }

  return apiFormRequest('/api/contacts/upload', {
    method: 'POST',
    token,
    tokenType,
    formData: buildContactsUploadFormData({
      collectionId,
      file,
      columnMapping: Object.fromEntries(mappingEntries),
    }),
  });
}

export async function getContactUploadStatus(uploadId, { token, tokenType } = {}) {
  if (!uploadId) throw new Error('Missing upload id.');
  if (!token) throw new Error('Sign in to check upload status.');

  const key = String(uploadId);
  const cached = uploadStatusCache.get(key);
  if (cached && Date.now() - cached.at < UPLOAD_STATUS_CACHE_MS) return cached.value;
  if (uploadStatusInFlight.has(key)) return uploadStatusInFlight.get(key);

  const request = spacedCustomerGet(() =>
    apiRequest(`/api/contacts/uploads/${encodeURIComponent(uploadId)}`, {
      token,
      tokenType,
    }),
  )
    .then((result) => {
      const data = result?.data && typeof result.data === 'object' ? result.data : {};
      const value = {
        ...result,
        data: {
          ...data,
          upload_id: data.upload_id || data.id || uploadId,
          status: normalizeContactUploadStatus(data.status),
        },
      };
      uploadStatusCache.set(key, { at: Date.now(), value });
      return value;
    })
    .finally(() => {
      uploadStatusInFlight.delete(key);
    });

  uploadStatusInFlight.set(key, request);
  return request;
}

/**
 * Poll GET /api/contacts/uploads/{upload_id} while status is pending or processing.
 */
export async function waitForContactUpload(
  uploadId,
  {
    token,
    tokenType,
    intervalMs = DEFAULT_UPLOAD_POLL_MS,
    shouldContinue,
    onUpdate,
  } = {},
) {
  if (!uploadId) throw new Error('Missing upload id.');

  let waitMs = Math.max(DEFAULT_UPLOAD_POLL_MS, intervalMs || 0);

  while (true) {
    if (shouldContinue && !shouldContinue()) {
      const cancelError = new Error('Upload status check cancelled.');
      cancelError.name = 'UploadPollCancelled';
      throw cancelError;
    }

    const latest = await getContactUploadStatus(uploadId, { token, tokenType });
    onUpdate?.(latest);

    if (
      isContactUploadTerminal(latest.data?.status) ||
      !isContactUploadInProgress(latest.data?.status)
    ) {
      return latest;
    }

    await new Promise((resolve) => {
      window.setTimeout(resolve, waitMs);
    });
    waitMs = Math.min(waitMs + 5000, 30000);
  }
}

/**
 * Local import fallback used only when the remote upload path is unavailable in tests.
 * Prefer uploadContactsFile for production uploads.
 */
export async function importCollectionContacts(
  collectionId,
  { fileName, contacts },
) {
  await new Promise((resolve) => setTimeout(resolve, 200));

  if (!collectionId) {
    throw new Error('Missing collection id.');
  }

  const uploadId = `upl-${Date.now()}`;
  const saved = appendImportedContacts(collectionId, contacts || [], { uploadId });

  return {
    success: true,
    data: {
      id: uploadId,
      upload_id: uploadId,
      file_name: fileName || 'contacts-import.xlsx',
      contacts: saved.slice(0, (contacts || []).length),
      total: (contacts || []).length,
    },
  };
}

function asCount(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

function formatUploadDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function uploadRowsFrom(payload) {
  const data = payload?.data ?? payload ?? [];
  if (Array.isArray(data)) return data;
  if (Array.isArray(data.uploads)) return data.uploads;
  if (Array.isArray(data.data)) return data.data;
  return [];
}

export function mapCollectionUpload(item = {}) {
  const successCount = asCount(
    item.successful_records ??
      item.success_count ??
      item.imported_count ??
      item.successful_rows ??
      item.processed_count,
  );
  const failedCount = asCount(
    item.failed_records ?? item.failed_count ?? item.failure_count ?? item.failed_rows,
  );
  const rowCount = asCount(
    item.total_records ??
      item.total_rows ??
      item.rows_count ??
      item.total ??
      item.row_count ??
      item.contacts_count,
  );
  const bytes = asCount(item.file_size ?? item.size_bytes ?? item.size);
  const uploader = item.uploaded_by || item.user_name || item.user?.name || 'You';
  const originalName = item.original_file_name || item.original_filename || item.original_name;
  const storedName = item.file_name || item.filename || item.name;

  return {
    id: String(item.upload_id || item.id || ''),
    collectionId: item.collection_id || item.collectionId || null,
    fileName: originalName || storedName || 'contacts-import.xlsx',
    storedFileName: storedName || '',
    fileType: item.file_type || item.fileType || '',
    uploadedAt: formatUploadDate(item.created_at || item.uploaded_at || item.updated_at),
    processedAt: item.processed_at ? formatUploadDate(item.processed_at) : '',
    uploadedBy: typeof uploader === 'string' ? uploader : 'You',
    rowCount: rowCount || successCount + failedCount,
    successCount,
    failedCount,
    status: normalizeContactUploadStatus(item.status) || 'pending',
    errorMessage: item.error_message || item.errorMessage || '',
    fileSizeLabel: bytes ? formatFileSize(bytes) : '—',
  };
}

/**
 * Uploads for one collection.
 * GET /api/contacts/{collection_id}/uploads
 */
export async function listCollectionUploads(collectionId, { token, tokenType } = {}) {
  if (!collectionId) return [];
  if (!token) throw new Error('Sign in to view uploads.');

  const params = new URLSearchParams({ page: '1', per_page: '100' });
  const result = await spacedCustomerGet(() =>
    apiRequest(
      `/api/contacts/${encodeURIComponent(collectionId)}/uploads?${params}`,
      { token, tokenType },
    ),
  );
  const rows = uploadRowsFrom(result)
    .map(mapCollectionUpload)
    .filter((upload) => upload.id);
  const pagination = result?.pagination
    || result?.meta
    || result?.data?.pagination
    || result?.data?.meta
    || {};
  const reportedTotal = Number(pagination.total);

  return Object.assign(rows, {
    total: Number.isFinite(reportedTotal) ? reportedTotal : rows.length,
  });
}

/** DELETE /api/contacts/uploads/{upload_id} */
export async function deleteContactUpload(uploadId, { token, tokenType } = {}) {
  if (!uploadId) throw new Error('Missing upload id.');
  if (!token) throw new Error('Sign in to delete an upload.');
  return apiRequest(`/api/contacts/uploads/${encodeURIComponent(uploadId)}`, {
    method: 'DELETE',
    token,
    tokenType,
  });
}

export function formatFileSize(bytes = 0) {
  if (!bytes) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const exponent = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / 1024 ** exponent;
  return `${value >= 10 || exponent === 0 ? value.toFixed(0) : value.toFixed(1)} ${units[exponent]}`;
}

export function isAcceptedExcelFile(file) {
  if (!file) return false;
  const name = String(file.name || '').toLowerCase();
  return name.endsWith('.xlsx') || name.endsWith('.xls') || name.endsWith('.csv');
}
