export const DASHBOARD_FILTERS = ['Category', 'Collection', 'Advanced Filter', 'Date'];

export const CUSTOMER_OVERVIEW_METRICS = [
  {
    id: 'total',
    label: 'Total Customers',
    value: '—',
    icon: 'users',
    accent: 'bg-[#EDE8F8] text-primary',
    bar: 'from-primary to-[#6B4FE0]',
  },
  {
    id: 'new',
    label: 'New Customers',
    value: '—',
    icon: 'userPlus',
    accent: 'bg-[#E8F8EF] text-[#1F9D55]',
    bar: 'from-[#1F9D55] to-[#34D399]',
  },
  {
    id: 'active',
    label: 'Active Customers',
    value: '—',
    icon: 'userCheck',
    accent: 'bg-[#E8F4FC] text-[#2E7DAD]',
    bar: 'from-[#2E7DAD] to-[#5B9FD4]',
  },
  {
    id: 'inactive',
    label: 'Inactive Customers',
    value: '—',
    icon: 'userMinus',
    accent: 'bg-[#FFF4E8] text-[#E67E22]',
    bar: 'from-[#E67E22] to-[#F5A623]',
  },
];

export const CUSTOMER_TAG_METRICS = [
  {
    id: 'new_customer',
    label: 'New customers',
    value: '—',
    icon: 'userPlus',
    accent: 'bg-[#EDE8F8] text-primary',
    bar: 'from-primary to-[#6B4FE0]',
  },
  {
    id: 'returning_customer',
    label: 'Returning customers',
    value: '—',
    icon: 'userCheck',
    accent: 'bg-[#E8F4FC] text-[#2E7DAD]',
    bar: 'from-[#2E7DAD] to-[#5B9FD4]',
  },
  {
    id: 'loyal_customer',
    label: 'Loyal customers',
    value: '—',
    icon: 'users',
    accent: 'bg-[#FFF4E8] text-[#E67E22]',
    bar: 'from-[#E67E22] to-[#F5A623]',
  },
  {
    id: 'high_value_customer',
    label: 'High value customers',
    value: '—',
    icon: 'checkCircle',
    accent: 'bg-[#F7F8FF] text-[#6B4FE0]',
    bar: 'from-[#6B4FE0] to-[#A78BFA]',
  },
  {
    id: 'inactive_customer',
    label: 'Tagged inactive',
    value: '—',
    icon: 'userMinus',
    accent: 'bg-[#F0F2F7] text-[#717171]',
    bar: 'from-[#717171] to-[#A1A1AA]',
  },
];

