export const CUSTOMER_ENGAGEMENT_BASE = '/customer-engagement';

export const CUSTOMER_ENGAGEMENT_NAV = [
  { label: 'Dashboard', path: `${CUSTOMER_ENGAGEMENT_BASE}/dashboard`, end: true },
  { label: 'Snapshot', path: `${CUSTOMER_ENGAGEMENT_BASE}/snapshot` },
  { label: 'Customers', path: `${CUSTOMER_ENGAGEMENT_BASE}/customers` },
  { label: 'Reports', path: `${CUSTOMER_ENGAGEMENT_BASE}/reports`, comingSoon: true },
  { label: 'Automations', path: `${CUSTOMER_ENGAGEMENT_BASE}/automations`, comingSoon: true },
];
