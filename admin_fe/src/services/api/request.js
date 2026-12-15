import { API_BASE_URL } from './config';

export class ApiError extends Error {
  constructor(message, { status, data } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

function messageFor(response, data) {
  if (response.status === 401) return 'Your session has expired. Sign in again.';
  if (response.status === 403) return 'You do not have access to this information.';
  if (response.status === 429) return data?.message || 'Too many requests. Wait a moment and try again.';
  return data?.message || 'Something went wrong. Please try again.';
}

/** JSON request against the platform API. Throws ApiError for network, HTTP and `success: false` failures. */
export async function apiRequest(path, { method = 'GET', body, token, tokenType = 'Bearer', signal } = {}) {
  const headers = { Accept: 'application/json' };
  if (token) headers.Authorization = `${tokenType} ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new ApiError('Could not reach the server. Check your connection and try again.');
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.success === false) {
    throw new ApiError(messageFor(response, data), { status: response.status, data });
  }
  return data;
}
