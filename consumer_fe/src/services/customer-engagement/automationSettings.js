import { apiRequest } from '../api/request';
import { isAutomationKind } from './automationKinds';
import { mediaFieldsFromApi } from './automationMedia';

export { AUTOMATION_KINDS, isAutomationKind } from './automationKinds';
import { DEFAULT_AUTOMATION_SETTINGS } from '../../components/customer-engagement/automations/settingsData';

const text = (value) => (value == null ? '' : String(value));

/** The form's time selects use HH:mm; the API may send HH:mm:ss. */
const toTime = (value) => text(value).slice(0, 5);

/** The date input needs YYYY-MM-DD even if the API sends a full timestamp. */
const toDate = (value) => text(value).slice(0, 10);

/**
 * Turns the API's snake_case settings into form values. Fields the API leaves null keep the
 * form's own defaults, and media fields (not part of this response) stay empty.
 */
export function mapSettingsToFormValues(data = {}) {
  const defaults = DEFAULT_AUTOMATION_SETTINGS;
  const pick = (value, fallback) => (value == null || value === '' ? fallback : text(value));

  return {
    ...defaults,
    enabled: Boolean(data.enabled),
    approvalOption: pick(data.approval_option, defaults.approvalOption),
    alertDays: pick(data.alert_days, defaults.alertDays),
    sendingTime: pick(toTime(data.sending_time), defaults.sendingTime),
    anniversaryTime: pick(data.anniversary_years, defaults.anniversaryTime),
    channel: pick(data.channel, defaults.channel),
    title: pick(data.title, defaults.title),
    callToAction: pick(data.call_to_action, defaults.callToAction),
    customCtaLabel: pick(data.custom_cta_label, defaults.customCtaLabel),
    ctaLink: pick(data.cta_link, defaults.ctaLink),
    message: pick(data.message, defaults.message),
    offerSetup: pick(data.offer_setup, defaults.offerSetup),
    description: pick(data.description, defaults.description),
    offerVisual: pick(data.offer_visual, defaults.offerVisual),
    voucherCode: pick(data.voucher_code, defaults.voucherCode),
    offerExpiryDate: pick(toDate(data.offer_expiry_date), defaults.offerExpiryDate),
    price: pick(data.price, defaults.price),
    discountedPrice: pick(data.discounted_price, defaults.discountedPrice),
    // Present only when the API returns the stored banner / attachment with the settings.
    ...(data.banner ? mediaFieldsFromApi('banner', data) : {}),
    ...(data.attachment ? mediaFieldsFromApi('attachment', data) : {}),
  };
}

export const AUTOMATION_SETTINGS_QUERY_KEY = ['automation-settings'];

export async function getAutomationSettings(kindId, { token, tokenType } = {}) {
  if (!isAutomationKind(kindId)) throw new Error(`Unknown automation type: ${kindId}`);

  const result = await apiRequest(`/api/automation/${kindId}/settings`, {
    token,
    tokenType,
  });

  return mapSettingsToFormValues(result?.data);
}

const nullable = (value) => {
  const trimmed = text(value).trim();
  return trimmed === '' ? null : trimmed;
};

/** API field names by the form field they come from; also used to place server validation errors. */
const FORM_TO_API_FIELD = {
  approvalOption: 'approval_option',
  alertDays: 'alert_days',
  sendingTime: 'sending_time',
  anniversaryTime: 'anniversary_years',
  callToAction: 'call_to_action',
  customCtaLabel: 'custom_cta_label',
  ctaLink: 'cta_link',
  offerSetup: 'offer_setup',
  offerVisual: 'offer_visual',
  voucherCode: 'voucher_code',
  offerExpiryDate: 'offer_expiry_date',
  discountedPrice: 'discounted_price',
};
const API_TO_FORM_FIELD = Object.fromEntries(
  Object.entries(FORM_TO_API_FIELD).map(([form, api]) => [api, form]),
);

/** Builds the PUT body from form values. Empty values go as null, except the custom CTA label. */
export function mapFormValuesToPayload(kindId, values) {
  const offerSetup = nullable(values.offerSetup);
  const hasOfferBody = offerSetup === 'offer-setup';

  return {
    enabled: Boolean(values.enabled),
    approval_option: nullable(values.approvalOption),
    alert_days: nullable(values.alertDays),
    sending_time: nullable(values.sendingTime),
    anniversary_years: kindId === 'anniversary' ? nullable(values.anniversaryTime) : null,
    channel: nullable(values.channel),
    title: nullable(values.title),
    call_to_action: nullable(values.callToAction),
    custom_cta_label: text(values.customCtaLabel).trim(),
    cta_link: nullable(values.ctaLink),
    message: nullable(values.message),
    offer_setup: offerSetup,
    description: hasOfferBody ? nullable(values.description) : null,
    offer_visual: hasOfferBody ? nullable(values.offerVisual) : null,
    voucher_code: hasOfferBody ? nullable(values.voucherCode) : null,
    offer_expiry_date: hasOfferBody ? nullable(values.offerExpiryDate) : null,
    price: hasOfferBody ? nullable(values.price) : null,
    discounted_price: hasOfferBody ? nullable(values.discountedPrice) : null,
  };
}

/** Converts the server's snake_case field errors into errors keyed by form field. */
export function mapApiFieldErrors(fieldErrors = {}) {
  return Object.fromEntries(
    Object.entries(fieldErrors).map(([apiField, message]) => [
      API_TO_FORM_FIELD[apiField] || apiField.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase()),
      message,
    ]),
  );
}

export async function saveAutomationSettings(kindId, values, { token, tokenType } = {}) {
  if (!isAutomationKind(kindId)) throw new Error(`Unknown automation type: ${kindId}`);

  const result = await apiRequest(`/api/automation/${kindId}/settings`, {
    method: 'PUT',
    body: mapFormValuesToPayload(kindId, values),
    token,
    tokenType,
  });

  return { message: result?.message, values: mapSettingsToFormValues(result?.data) };
}
