import { STANDARD_FIELD_KEYS } from './contactFields';

const STORAGE_PREFIX = 'engage.ce.collection-columns:';

function optionalKeys(keys = []) {
  return [...new Set(keys.map((key) => String(key || '').trim()).filter(Boolean))]
    .filter((key) => !STANDARD_FIELD_KEYS.includes(key))
    .sort();
}

export function readCollectionColumns(collectionId) {
  if (!collectionId || typeof window === 'undefined') return [];
  try {
    const raw = window.sessionStorage.getItem(`${STORAGE_PREFIX}${collectionId}`);
    const parsed = raw ? JSON.parse(raw) : [];
    return optionalKeys(Array.isArray(parsed) ? parsed : []);
  } catch {
    return [];
  }
}

export function rememberCollectionColumns(collectionId, keys = []) {
  const next = optionalKeys(keys);
  if (!collectionId || typeof window === 'undefined') return next;
  try {
    window.sessionStorage.setItem(`${STORAGE_PREFIX}${collectionId}`, JSON.stringify(next));
  } catch {
    // Ignore private-mode and quota failures.
  }
  return next;
}

export function attributeKeysFromContacts(contacts = []) {
  const keys = [];
  contacts.forEach((contact) => {
    const fields = contact?.custom_fields || contact?.attributes;
    if (!fields || Array.isArray(fields) || typeof fields !== 'object') return;
    Object.entries(fields).forEach(([key, value]) => {
      if (value == null || String(value).trim() === '') return;
      keys.push(key);
    });
  });
  return optionalKeys(keys);
}

function labelFromKey(key) {
  return String(key || '')
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export function columnsForKeys(keys = [], catalog = {}) {
  const byKey = new Map();
  [...(catalog.recommended || []), ...(catalog.custom || [])].forEach((field) => {
    if (field?.key) byKey.set(field.key, field);
  });

  return optionalKeys(keys).map((key) => {
    const field = byKey.get(key);
    if (field) return field;
    return {
      key,
      label: labelFromKey(key),
      group: 'custom',
      required: false,
    };
  });
}
