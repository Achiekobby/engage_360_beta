export const APPROVAL_OPTIONS = [
  { value: 'auto', label: 'Auto-approval' },
  { value: 'business', label: 'Business-approval' },
];

export const ALERT_DAY_OPTIONS = [
  { value: '1', label: '1 day' },
  { value: '2', label: '2 days' },
  { value: '3', label: '3 days' },
  { value: '5', label: '5 days' },
  { value: '7', label: '7 days' },
];

export const SENDING_TIME_OPTIONS = [
  { value: '00:00', label: '12:00 AM' },
  { value: '08:00', label: '08:00 AM' },
  { value: '09:00', label: '09:00 AM' },
  { value: '10:00', label: '10:00 AM' },
  { value: '12:00', label: '12:00 PM' },
  { value: '15:00', label: '03:00 PM' },
  { value: '18:00', label: '06:00 PM' },
];

export const ANNIVERSARY_TIME_OPTIONS = [
  { value: '1', label: '1 yr' },
  { value: '2', label: '2 yrs' },
  { value: '3', label: '3 yrs' },
  { value: '5', label: '5 yrs' },
  { value: '10', label: '10 yrs' },
  { value: 'every', label: 'Every year' },
];

export const CHANNEL_OPTIONS = [
  { value: 'sms', label: 'SMS' },
  { value: 'email', label: 'Email' },
  { value: 'whatsapp', label: 'WhatsApp' },
];

export const CTA_OPTIONS = [
  { value: 'buy-now', label: 'Buy Now' },
  { value: 'shop-now', label: 'Shop now' },
  { value: 'claim-offer', label: 'Claim offer' },
  { value: 'learn-more', label: 'Learn more' },
  { value: 'contact-us', label: 'Contact us' },
  { value: 'other', label: 'Other' },
];

export const OFFER_VISUAL_OPTIONS = [
  { value: 'image', label: 'Image' },
  { value: 'video', label: 'Video' },
  { value: 'none', label: 'No visual' },
];

export const OFFER_SETUP_OPTIONS = [
  { value: 'offer-setup', label: 'Offer set-up' },
  { value: 'attachment-only', label: 'Attachment Only' },
  { value: 'message-only', label: 'Message only' },
];

const OVERVIEW_COPY = {
  birthday: {
    title: 'Overview',
    subtitle: 'Review the birthday automation configured by this business',
    labels: {
      approvalOption: 'Approval Options',
      alertDays: 'Business Alerts Before Birthday',
      sendingTime: 'Birthday Sending Time',
      title: 'Title',
      callToAction: 'Call to Action',
      message: 'Message',
      description: 'Description',
      bannerName: 'Banner',
      offerVisual: 'Offer Visual',
      voucherCode: 'Voucher / Offer Code',
      attachmentName: 'Attachment',
      offerExpiryDate: 'Offer Expiry Date',
      price: 'Price',
      discountedPrice: 'Discounted Price',
      anniversaryTime: 'Anniversary Time',
    },
    headerIcon: 'gift',
  },
  welcome: {
    title: 'Overview',
    subtitle: 'Review the welcome automation configured by this business',
    labels: {
      approvalOption: 'Approval Options',
      alertDays: 'Business Alerts Before Welcome',
      sendingTime: 'Welcome Sending Time',
      title: 'Title',
      callToAction: 'Call to Action',
      message: 'Message',
      description: 'Description',
      bannerName: 'Banner',
      offerVisual: 'Offer Visual',
      voucherCode: 'Voucher / Offer Code',
      attachmentName: 'Attachment',
      offerExpiryDate: 'Offer Expiry Date',
      price: 'Price',
      discountedPrice: 'Discounted Price',
      anniversaryTime: 'Anniversary Time',
    },
    headerIcon: 'message',
  },
  anniversary: {
    title: 'Overview',
    subtitle: 'Review the anniversary automation configured by this business',
    labels: {
      approvalOption: 'Approval Options',
      alertDays: 'Business Alerts Before Anniversary',
      sendingTime: 'Anniversary Sending Time',
      title: 'Title',
      callToAction: 'Call to Action',
      message: 'Message',
      description: 'Description',
      bannerName: 'Banner',
      offerVisual: 'Offer Visual',
      voucherCode: 'Voucher / Offer Code',
      attachmentName: 'Attachment',
      offerExpiryDate: 'Offer Expiry Date',
      price: 'Price',
      discountedPrice: 'Discounted Price',
      anniversaryTime: 'Anniversary Time',
    },
    headerIcon: 'award',
  },
  holidays: {
    title: 'Overview',
    subtitle: 'Review the holiday automation configured by this business',
    labels: {
      approvalOption: 'Approval Options',
      alertDays: 'Business Alerts Before Holiday',
      sendingTime: 'Holiday Sending Time',
      title: 'Title',
      callToAction: 'Call to Action',
      message: 'Message',
      description: 'Description',
      bannerName: 'Banner',
      offerVisual: 'Offer Visual',
      voucherCode: 'Voucher / Offer Code',
      attachmentName: 'Attachment',
      offerExpiryDate: 'Offer Expiry Date',
      price: 'Price',
      discountedPrice: 'Discounted Price',
      anniversaryTime: 'Anniversary Time',
    },
    headerIcon: 'wallet',
  },
};

export function getOverviewCopy(kindId = 'birthday') {
  return OVERVIEW_COPY[kindId] ?? OVERVIEW_COPY.birthday;
}

export function getOptionLabel(options, value, fallback = '—') {
  return options.find((option) => option.value === value)?.label || fallback;
}

export function getChannelLabel(channel) {
  return getOptionLabel(CHANNEL_OPTIONS, channel, 'SMS');
}

export function getOfferSetupLabel(offerSetup) {
  return getOptionLabel(OFFER_SETUP_OPTIONS, offerSetup, 'Offer set-up');
}

export function formatDisplayDate(isoDate) {
  if (!isoDate) return '—';
  const [year, month, day] = isoDate.split('-');
  if (!year || !month || !day) return isoDate;
  return `${day}-${month}-${year}`;
}
