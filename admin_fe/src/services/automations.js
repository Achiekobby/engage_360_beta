import { apiRequest } from './api/request';

const text = (value) => (value == null ? '' : String(value));

/** Maps the API's snake_case settings onto the camelCase shape the overview components read. */
export function mapAutomationSettings(data = {}) {
  return {
    enabled: Boolean(data.enabled),
    approvalOption: text(data.approval_option),
    alertDays: text(data.alert_days),
    sendingTime: text(data.sending_time),
    anniversaryTime: text(data.anniversary_years),
    channel: text(data.channel),
    title: text(data.title),
    callToAction: text(data.call_to_action),
    customCtaLabel: text(data.custom_cta_label),
    ctaLink: text(data.cta_link),
    message: text(data.message),
    offerSetup: text(data.offer_setup),
    description: text(data.description),
    offerVisual: text(data.offer_visual),
    voucherCode: text(data.voucher_code),
    offerExpiryDate: text(data.offer_expiry_date),
    price: text(data.price),
    discountedPrice: text(data.discounted_price),
    // The settings endpoint returns no media or business details.
    bannerName: '',
    bannerPreviewUrl: '',
    attachmentName: '',
    attachmentPreviewUrl: '',
    businessName: '',
  };
}

/** A business that has never saved the automation comes back disabled with every field null. */
export function isAutomationConfigured(data = {}) {
  return Object.entries(data).some(
    ([key, value]) => key !== 'enabled' && key !== 'custom_cta_label' && value != null && value !== '',
  );
}

export async function getAutomationSettings(kindId, { token, tokenType, signal } = {}) {
  const result = await apiRequest(`/api/automation/${encodeURIComponent(kindId)}/settings`, {
    token,
    tokenType,
    signal,
  });
  const data = result?.data ?? {};

  return { settings: mapAutomationSettings(data), configured: isAutomationConfigured(data) };
}
