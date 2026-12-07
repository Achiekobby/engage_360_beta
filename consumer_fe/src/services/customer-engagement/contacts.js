import { apiRequest } from '../api/request';
import {
  clearSessionCache,
  readSessionCache,
  spacedCustomerGet,
  writeSessionCache,
} from './requestCache';

/**
 * Contacts for one upload: GET /api/contacts/uploads/{upload_id}/contacts.
 * Contacts for a collection: GET /api/collections/{collection_id}/contacts.
 * The local store only keeps contacts created in this session before a refresh.
 */

const CONTACTS_BY_COLLECTION = new Map();

function getStore(collectionId) {
  const key = String(collectionId || '');
  if (!key) return [];
  if (!CONTACTS_BY_COLLECTION.has(key)) {
    CONTACTS_BY_COLLECTION.set(key, []);
  }
  return CONTACTS_BY_COLLECTION.get(key);
}

function readAttributes(attributes) {
  if (Array.isArray(attributes)) {
    return attributes.reduce((fields, item) => {
      if (!item || typeof item !== 'object') return fields;
      const key = item.key || item.name || item.field;
      if (!key) return fields;
      fields[key] = item.value ?? '';
      return fields;
    }, {});
  }
  if (attributes && typeof attributes === 'object') return { ...attributes };
  return {};
}

export function readCategoryName(value) {
  if (value == null || value === '') return '';
  if (typeof value === 'string' || typeof value === 'number') return String(value).trim();
  if (typeof value === 'object') {
    return readCategoryName(value.name || value.label || value.title || value.category_name);
  }
  return '';
}

function readCollectionName(item) {
  return (
    readCategoryName(item.collection_name) ||
    readCategoryName(item.collectionName) ||
    readCategoryName(item.collection?.name) ||
    ''
  );
}

function readContactCategory(item, customFields = {}) {
  return (
    readCategoryName(item.category_name) ||
    readCategoryName(item.categoryName) ||
    readCategoryName(item.category) ||
    readCategoryName(item.collection?.category_name) ||
    readCategoryName(item.collection?.category) ||
    readCategoryName(customFields.category_name) ||
    readCategoryName(customFields.category) ||
    ''
  );
}

function readIsActive(value) {
  if (value == null || value === '') return true;
  if (value === true || value === 1 || value === '1') return true;
  if (value === false || value === 0 || value === '0') return false;
  return Boolean(value);
}

function readDoNotDisturb(item) {
  const value = item?.is_dnd ?? item?.isDnd;
  if (value != null && value !== '') {
    return value === true || value === 1 || value === '1' || value === 'true';
  }
  return !readIsActive(item?.is_active);
}

function formatContactDate(value) {
  if (!value) return '';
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

export function mapContactFromApi(item = {}, collectionId) {
  const attributes = readAttributes(item.attributes);
  const customFields = {
    ...attributes,
    ...(item.custom_fields || item.customFields || {}),
  };
  const isDnd = readDoNotDisturb(item);
  const createdAt = item.created_at || item.createdAt || item.registered_at || item.registeredAt || '';
  const firstName = String(item.first_name || item.firstName || customFields.first_name || '').trim();
  const lastName = String(item.last_name || item.lastName || customFields.last_name || '').trim();
  const fullName =
    item.full_name ||
    item.fullName ||
    [firstName, lastName].filter(Boolean).join(' ') ||
    'Unknown';
  const phone = item.phone_number || item.phone || customFields.phone_number || '';

  return {
    id: item.id ? String(item.id) : `c-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    fullName,
    firstName,
    lastName,
    gender: item.gender || customFields.gender || '',
    age: item.age || item.age_range || customFields.age_range || customFields.age || '',
    phone,
    email: item.email || customFields.email || '',
    region: item.region || customFields.region || '',
    location: item.location || customFields.residential_location || customFields.location || '',
    category: readContactCategory(item, customFields),
    subCategory: item.sub_category || item.subCategory || '',
    customerTag: String(item.customer_tag || item.customerTag || '').trim(),
    segment: item.customer_tag || item.customerTag || item.segment || item.customer_segment || '',
    createdAt,
    registeredAt: formatContactDate(createdAt),
    customerSince: item.customer_since || item.customerSince || '',
    whatsapp: item.whatsapp || phone,
    imageUrl: item.image_url || item.imageUrl || null,
    notes: Array.isArray(item.notes) ? item.notes : [],
    custom_fields: customFields,
    isDnd,
    isActive: !isDnd,
    collectionId: String(item.collection_id || item.collectionId || collectionId || ''),
    collectionName: readCollectionName(item),
    uploadId: item.contact_file_id || item.upload_id || item.uploadId || null,
  };
}

export function getCollectionContactsStore(collectionId) {
  return [...getStore(collectionId)];
}

export function setCollectionContactsStore(collectionId, contacts) {
  CONTACTS_BY_COLLECTION.set(String(collectionId), contacts || []);
  return getCollectionContactsStore(collectionId);
}

export function appendImportedContacts(collectionId, contacts, { uploadId } = {}) {
  const current = getStore(collectionId);
  const mapped = (contacts || []).map((contact, index) =>
    mapContactFromApi(
      {
        ...contact,
        id: contact.id || `imported-${Date.now()}-${index}`,
        uploadId: uploadId || contact.uploadId || contact.upload_id || null,
      },
      collectionId,
    ),
  );
  const next = [...mapped, ...current];
  CONTACTS_BY_COLLECTION.set(String(collectionId), next);
  return next;
}

function contactsMeta(pagination = {}, { page, pageSize, total }) {
  const perPage = Number(pagination.per_page) || pageSize || 20;
  const count = Number(pagination.total);
  const safeTotal = Number.isFinite(count) ? count : total;
  const currentPage = Number(pagination.current_page) || page || 1;
  const lastPage = Number(pagination.last_page) || Math.max(1, Math.ceil(safeTotal / perPage) || 1);

  return {
    total: safeTotal,
    page: currentPage,
    pageSize: perPage,
    totalPages: lastPage,
  };
}

function isContactRecord(item) {
  return Boolean(
    item &&
      typeof item === 'object' &&
      !Array.isArray(item) &&
      (item.id || item.phone_number || item.first_name),
  );
}

function rowsFromValue(value, depth = 0) {
  if (depth > 4 || value == null) return [];
  if (Array.isArray(value)) {
    const direct = value.filter(isContactRecord);
    const nested = value.flatMap((item) =>
      isContactRecord(item) ? [] : rowsFromValue(item, depth + 1),
    );
    if (direct.length >= nested.length && direct.length) return direct;
    if (nested.length) return nested;
    return direct;
  }
  if (typeof value !== 'object') return [];

  const preferred = value.contacts ?? value.items ?? value.results ?? value.data;
  const nested =
    preferred != null && preferred !== value ? rowsFromValue(preferred, depth + 1) : [];
  const siblings = Object.entries(value)
    .filter(([key]) => !['contacts', 'items', 'results', 'data', 'meta', 'pagination', 'links'].includes(key))
    .map(([, item]) => item)
    .filter(isContactRecord);

  if (nested.length > siblings.length) return nested;
  if (siblings.length) return siblings;
  if (nested.length) return nested;
  if (isContactRecord(value)) return [value];
  return [];
}

function contactRowsFrom(result) {
  return rowsFromValue(result?.data ?? result);
}

function contactListParams({ page, pageSize, search, gender, location }) {
  const params = new URLSearchParams({
    page: String(page || 1),
    per_page: String(pageSize || 20),
  });
  const query = String(search || '').trim();
  if (query) params.set('search', query);
  if (gender) params.set('gender', gender);
  if (location) params.set('location', location);
  return params;
}

const contactListCache = new Map();
const contactListInFlight = new Map();
const CONTACT_LIST_CACHE_MS = 1000 * 60 * 5;
let contactListLimitedUntil = 0;

export function clearContactListCache() {
  contactListCache.clear();
  clearSessionCache('contact-list:');
}

function contactListResult(result, collectionId, { page, pageSize }) {
  const rows = contactRowsFrom(result).map((item) =>
    mapContactFromApi(item, item?.collection_id || collectionId),
  );
  const pagination = result?.pagination || result?.meta || result?.data?.pagination || {};

  return {
    data: rows,
    meta: contactsMeta(pagination, { page, pageSize, total: rows.length }),
  };
}

async function fetchContactList(path, { token, tokenType, collectionId, page, pageSize, fresh = false }) {
  const now = Date.now();
  const cached = contactListCache.get(path);

  if (!fresh && cached && now - cached.at < CONTACT_LIST_CACHE_MS) return cached.value;
  if (!fresh) {
    const stored = readSessionCache(`contact-list:${path}`, CONTACT_LIST_CACHE_MS);
    if (stored) {
      contactListCache.set(path, stored);
      return stored.value;
    }
  }
  if (contactListInFlight.has(path)) return contactListInFlight.get(path);
  if (now < contactListLimitedUntil) {
    if (cached) return cached.value;
    const error = new Error('Too many contact requests. Wait a moment and try again.');
    error.status = 429;
    throw error;
  }

  const request = (async () => {
    let result;
    try {
      result = await spacedCustomerGet(() => apiRequest(path, { token, tokenType }));
    } catch (error) {
      if (error?.status === 429) {
        contactListLimitedUntil = Date.now() + (error.retryAfterMs || 60000);
        if (cached) return cached.value;
      }
      throw error;
    }

    const value = contactListResult(result, collectionId, { page, pageSize });
    const entry = { at: Date.now(), value };
    contactListCache.set(path, entry);
    writeSessionCache(`contact-list:${path}`, value);
    return value;
  })().finally(() => {
    contactListInFlight.delete(path);
  });

  contactListInFlight.set(path, request);
  return request;
}

/**
 * Contacts imported by one upload file.
 * GET /api/contacts/uploads/{upload_id}/contacts
 */
export async function listUploadContacts(
  uploadId,
  { page = 1, pageSize = 20, search = '', gender = '', location = '', token, tokenType, fresh = false } = {},
) {
  if (!uploadId) {
    return { data: [], meta: { total: 0, page: 1, pageSize, totalPages: 1 } };
  }
  if (!token) {
    throw new Error('Sign in to view contacts.');
  }

  const path = `/api/contacts/uploads/${encodeURIComponent(uploadId)}/contacts?${contactListParams({
    page,
    pageSize,
    search,
    gender,
    location,
  })}`;

  return fetchContactList(path, {
    token,
    tokenType,
    collectionId: null,
    page,
    pageSize,
    fresh,
  });
}

/**
 * Every contact in a collection.
 * GET /api/collections/{collection_id}/contacts
 */
export async function listCollectionContacts(
  collectionId,
  {
    page = 1,
    pageSize = 25,
    search = '',
    gender = '',
    location = '',
    uploadId = '',
    token,
    tokenType,
    fresh = false,
  } = {},
) {
  if (uploadId) {
    return listUploadContacts(uploadId, {
      page,
      pageSize,
      search,
      gender,
      location,
      token,
      tokenType,
      fresh,
    });
  }

  if (!collectionId) {
    return { data: [], meta: { total: 0, page: 1, pageSize, totalPages: 1 } };
  }
  if (!token) {
    throw new Error('Sign in to view contacts.');
  }

  const path = `/api/collections/${encodeURIComponent(collectionId)}/contacts?${contactListParams({
    page,
    pageSize,
    search,
    gender,
    location,
  })}`;

  return fetchContactList(path, {
    token,
    tokenType,
    collectionId,
    page,
    pageSize,
    fresh,
  });
}

export async function queryCollectionContacts(collectionId, filters = {}) {
  return listCollectionContacts(collectionId, filters);
}

/**
 * DELETE /api/delete-contact/{contact_id}
 */
export async function deleteContact(contactId, { token, tokenType } = {}) {
  if (!contactId) throw new Error('Missing contact id.');
  if (!token) throw new Error('Sign in to delete a contact.');
  return apiRequest(`/api/delete-contact/${encodeURIComponent(contactId)}`, {
    method: 'DELETE',
    token,
    tokenType,
  });
}

const CONTACT_CORE_KEYS = new Set(['first_name', 'last_name', 'phone_number']);

function contactAttributeValue(value) {
  if (typeof value === 'string') return value.trim();
  return value;
}

/**
 * PATCH /api/contacts/{contact_id}/dnd
 */
export async function setContactDoNotDisturb(contactId, isDnd, { token, tokenType } = {}) {
  if (!contactId) throw new Error('Missing contact id.');
  if (!token) throw new Error('Sign in to update a contact.');
  return apiRequest(`/api/contacts/${encodeURIComponent(contactId)}/dnd`, {
    method: 'PATCH',
    token,
    tokenType,
    body: { is_dnd: Boolean(isDnd) },
  });
}

/**
 * GET /api/contacts/tags
 */
const CONTACT_TAGS_CACHE_MS = 1000 * 60 * 30;
const CONTACT_TAGS_SESSION_KEY = 'contact-tags';
const storedContactTags = readSessionCache(CONTACT_TAGS_SESSION_KEY, CONTACT_TAGS_CACHE_MS);
let contactTagsCache = storedContactTags?.value || null;
let contactTagsCachedAt = storedContactTags?.at || 0;
let contactTagsInFlight = null;

function contactTagsFrom(result) {
  const rows = Array.isArray(result?.data) ? result.data : [];
  return rows
    .map((item) => ({
      value: String(item?.value || '').trim(),
      label: String(item?.label || item?.value || '').trim(),
    }))
    .filter((item) => item.value && item.label);
}

export async function getContactTags({ token, tokenType } = {}) {
  if (!token) throw new Error('Sign in to view contact tags.');
  const now = Date.now();
  if (contactTagsCache && now - contactTagsCachedAt < CONTACT_TAGS_CACHE_MS) {
    return contactTagsCache;
  }
  if (contactTagsInFlight) return contactTagsInFlight;

  contactTagsInFlight = spacedCustomerGet(() =>
    apiRequest('/api/contacts/tags', { token, tokenType }),
  )
    .then((result) => {
      contactTagsCache = contactTagsFrom(result);
      contactTagsCachedAt = Date.now();
      writeSessionCache(CONTACT_TAGS_SESSION_KEY, contactTagsCache);
      return contactTagsCache;
    })
    .catch((error) => {
      if (error?.status === 429 && contactTagsCache) return contactTagsCache;
      throw error;
    })
    .finally(() => {
      contactTagsInFlight = null;
    });

  return contactTagsInFlight;
}

/**
 * PATCH /api/contacts/{contact_id}/tag
 */
export async function setContactTag(contactId, customerTag, { token, tokenType } = {}) {
  if (!contactId) throw new Error('Missing contact id.');
  if (!token) throw new Error('Sign in to update a contact.');
  const tag = String(customerTag || '').trim();
  if (!tag) throw new Error('Choose a contact tag.');
  return apiRequest(`/api/contacts/${encodeURIComponent(contactId)}/tag`, {
    method: 'PATCH',
    token,
    tokenType,
    body: { customer_tag: tag },
  });
}

/**
 * PATCH /api/contacts/{contact_id}
 * Profile updates send first_name, last_name, phone_number, and other fields in attributes.
 */
export async function updateContact(contactId, payload = {}, { token, tokenType } = {}) {
  if (!contactId) throw new Error('Missing contact id.');
  if (!token) throw new Error('Sign in to update a contact.');

  const body = {};
  if (payload.first_name != null) body.first_name = String(payload.first_name).trim();
  if (payload.last_name != null) body.last_name = String(payload.last_name).trim();
  if (payload.phone_number != null) {
    body.phone_number = String(payload.phone_number).replace(/\D/g, '');
  }

  const attributes = {};
  const supplied = payload.attributes;
  if (supplied && typeof supplied === 'object' && !Array.isArray(supplied)) {
    Object.entries(supplied).forEach(([key, value]) => {
      if (value == null || String(value).trim() === '') return;
      attributes[key] = contactAttributeValue(value);
    });
  }
  Object.entries(payload).forEach(([key, value]) => {
    if (
      CONTACT_CORE_KEYS.has(key) ||
      key === 'attributes' ||
      key === 'is_active' ||
      key === 'is_dnd' ||
      key === 'customer_tag' ||
      key === 'customerTag' ||
      key === 'collection_id' ||
      key === 'collectionId' ||
      key === 'contact_file_id' ||
      key === 'uploadId' ||
      key === 'id'
    ) {
      return;
    }
    if (value == null || String(value).trim() === '') return;
    attributes[key] = contactAttributeValue(value);
  });
  if (Object.keys(attributes).length) body.attributes = attributes;

  return apiRequest(`/api/contacts/${encodeURIComponent(contactId)}`, {
    method: 'PATCH',
    token,
    tokenType,
    body,
  });
}

/**
 * POST /api/add-contact
 * Required: collection_id, first_name, last_name, phone_number.
 * Any other saved column with a value is included on the same body.
 */
export async function addContact(payload = {}, { token, tokenType } = {}) {
  if (!token) throw new Error('Sign in to add a contact.');
  const collectionId = payload.collection_id || payload.collectionId;
  if (!collectionId) throw new Error('Choose a collection for this contact.');

  const body = { collection_id: String(collectionId) };
  Object.entries(payload).forEach(([key, value]) => {
    if (key === 'collection_id' || key === 'collectionId' || key === 'contact_file_id' || key === 'uploadId') {
      return;
    }
    if (value == null || String(value).trim() === '') return;
    body[key] = typeof value === 'string' ? value.trim() : value;
  });

  if (!body.first_name || !body.last_name || !body.phone_number) {
    throw new Error('First name, last name, and phone number are required.');
  }

  return apiRequest('/api/add-contact', {
    method: 'POST',
    token,
    tokenType,
    body,
  });
}

export const COLLECTION_CONTACTS_QUERY_KEY = ['collection-contacts'];
export const CONTACT_STATISTICS_QUERY_KEY = ['contact-statistics', 'rate'];
export const CONTACT_DEMOGRAPHICS_QUERY_KEY = ['contact-demographics'];
export const CONTACT_AGE_LOCATION_QUERY_KEY = ['contact-age-location-statistics'];
export const CONTACT_TAG_STATISTICS_QUERY_KEY = ['contact-tag-statistics'];

function readCount(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

function readStatCount(entry) {
  if (entry && typeof entry === 'object') return readCount(entry.count);
  return readCount(entry);
}

function readChange(value) {
  if (value == null || String(value).trim() === '') return null;
  const parsed = Number(String(value).replace(/%/g, '').trim());
  return Number.isFinite(parsed) ? parsed : null;
}

/** Prefer the API rate. When it is null, derive it from this month and last month. */
function readGrowthRate(growth) {
  const raw = growth?.growth_rate;
  if (raw != null && String(raw).trim() !== '') {
    const parsed = Number(String(raw).replace(/%/g, '').trim());
    if (Number.isFinite(parsed)) return parsed;
  }

  const current = readCount(growth?.current_month);
  const previous = readCount(growth?.previous_month);
  if (previous <= 0) return current > 0 ? 100 : 0;
  return ((current - previous) / previous) * 100;
}

export async function getContactStatistics({ token, tokenType } = {}) {
  if (!token) throw new Error('Sign in to view customer statistics.');
  const result = await apiRequest('/api/contacts/statistics', { token, tokenType });
  const data = result?.data && typeof result.data === 'object' ? result.data : {};
  const growth = data.customer_growth && typeof data.customer_growth === 'object' ? data.customer_growth : {};
  const currentMonth = readCount(growth.current_month);
  const previousMonth = readCount(growth.previous_month);
  const totalCustomers = data.total_customers != null
    ? readStatCount(data.total_customers)
    : readCount(data.total_contacts);

  return {
    totalCustomers,
    newCustomers: readStatCount(data.new_customers),
    activeCustomers: readStatCount(data.active_customers),
    inactiveCustomers: readStatCount(data.inactive_customers),
    totalCategories: readCount(data.total_categories),
    totalCollections: readCount(data.total_collections),
    totalContacts: totalCustomers,
    growth: {
      currentMonth,
      previousMonth,
      growthRate: readGrowthRate(growth),
      period: growth.period || 'monthly',
    },
  };
}

function normalizeDemographicSeries(entry) {
  if (!Array.isArray(entry)) return [];
  return entry.flatMap((item) => {
    const label = item?.label == null ? '' : String(item.label).trim();
    if (!label) return [];
    return [{ label, value: readStatCount(item.count) }];
  });
}

export async function getContactDemographics({ token, tokenType } = {}) {
  if (!token) throw new Error('Sign in to view customer demographics.');
  const result = await spacedCustomerGet(() =>
    apiRequest('/api/contacts/demographics', { token, tokenType }),
  );
  const data = result?.data && typeof result.data === 'object' ? result.data : {};

  return {
    region: normalizeDemographicSeries(data.customers_by_region),
    gender: normalizeDemographicSeries(data.customers_by_gender),
  };
}

export async function getContactAgeLocationStatistics({ token, tokenType } = {}) {
  if (!token) throw new Error('Sign in to view age and location statistics.');
  const result = await spacedCustomerGet(() =>
    apiRequest('/api/contacts/age-location-statistics', { token, tokenType }),
  );
  const data = result?.data && typeof result.data === 'object' ? result.data : {};

  return {
    age: normalizeDemographicSeries(data.customers_by_age_group),
    location: normalizeDemographicSeries(data.customers_by_location),
  };
}

export async function getContactTagStatistics({ token, tokenType } = {}) {
  if (!token) throw new Error('Sign in to view customer tag statistics.');
  const result = await spacedCustomerGet(() =>
    apiRequest('/api/contacts/tag-statistics', { token, tokenType }),
  );
  const data = result?.data && typeof result.data === 'object' ? result.data : {};
  const tags = Array.isArray(data.customer_tags) ? data.customer_tags : [];

  return tags.flatMap((item) => {
    const value = item?.value == null ? '' : String(item.value).trim();
    if (!value) return [];
    return [{ value, count: readStatCount(item.count), change: readChange(item.change) }];
  });
}
