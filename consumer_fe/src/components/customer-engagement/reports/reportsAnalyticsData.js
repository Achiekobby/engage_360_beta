export const REPORT_TABS = [
  {
    id: 'customer',
    label: 'Customers',
    title: 'Overall Data Health',
    subtitle: 'High-level view of customer volume, activity, and growth trends',
  },
  {
    id: 'contactability',
    label: 'Contactability & Reachability',
    title: 'Contactability & Reachability',
    subtitle: 'Phone and email validity plus campaign readiness over time',
  },
  {
    id: 'data-quality',
    label: 'Data Quality',
    title: 'Data Quality',
    subtitle: 'Profile completeness, duplicates, and invalid contact details',
  },
  {
    id: 'distribution',
    label: 'Customer Distribution',
    title: 'Customer Distribution',
    subtitle: 'Analysis of how customers are spread and growing across key dimensions',
  },
  {
    id: 'churn-retention',
    label: 'Churn & Retention',
    title: 'Churn & Retention',
    subtitle: 'Active, at-risk, and churned customers with retention metrics',
  },
];

export const REPORT_RANGE_OPTIONS = [
  { id: '3m', label: 'Last 3 months' },
  { id: '6m', label: 'Last 6 months' },
  { id: 'custom', label: 'Custom' },
];

// Placeholder figures until the reports API is wired up.
// `deltaGood` says whether movement in the delta's direction is good news,
// so a rising At-risk count is shown as bad and a falling Inactive count as good.
export const CUSTOMER_HEALTH_GROUPS = [
  { id: 'loyal', label: 'Loyal', description: 'Engage often', count: 8300, delta: 3.1, deltaGood: true, color: '#4B0FD0' },
  { id: 'active', label: 'Active', description: 'Engaged recently', count: 17100, delta: 1.2, deltaGood: true, color: '#8B5CF6' },
  { id: 'new', label: 'New', description: 'Joined this period', count: 3180, delta: 6.5, deltaGood: true, color: '#16A34A' },
  { id: 'at-risk', label: 'At-risk', description: 'Engagement is slowing', count: 9400, delta: 4.0, deltaGood: false, color: '#EA6A1E' },
  { id: 'inactive', label: 'Inactive', description: 'No recent activity', count: 9720, delta: -2.2, deltaGood: true, color: '#6B6B80' },
  { id: 'churned', label: 'Churned', description: 'Stopped engaging', count: 4700, delta: 0.8, deltaGood: false, color: '#B91C1C' },
];

export const HEALTHY_GROUP_IDS = ['loyal', 'active', 'new'];

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// [healthy, attention, lost] per month, Jan -> Dec. The latest December
// matches CUSTOMER_HEALTH_GROUPS so the page tells one consistent story.
const TREND_ROWS_BY_YEAR = {
  2025: [
    [16000, 6000, 11800], [16500, 6100, 12000], [17000, 6300, 12200], [17600, 6400, 12400],
    [18100, 6600, 12500], [18700, 6700, 12700], [19200, 6900, 12800], [19800, 7000, 12900],
    [20300, 7100, 12900], [20700, 7200, 12900], [20700, 7100, 12900], [20700, 7200, 13000],
  ],
  2026: [
    [20300, 7000, 13900], [21100, 7200, 14000], [21900, 7400, 14200], [22500, 7600, 14500],
    [23000, 7800, 14500], [23300, 7900, 14600], [23560, 8000, 14640], [25000, 8400, 14500],
    [25900, 8700, 14500], [27000, 9000, 14300], [28000, 9200, 14200], [28580, 9400, 14420],
  ],
};

export const CUSTOMER_BASE_TREND_BY_YEAR = Object.fromEntries(
  Object.entries(TREND_ROWS_BY_YEAR).map(([year, rows]) => [
    year,
    rows.map(([healthy, attention, lost], index) => ({
      month: MONTHS[index],
      healthy,
      attention,
      lost,
    })),
  ]),
);

export const CUSTOMER_TREND_YEARS = Object.keys(TREND_ROWS_BY_YEAR).map(Number).sort((a, b) => b - a);

// Reachability funnel and channel reach. Placeholder figures, consistent with the
// 52,400-customer base above; the 10,500 lost along the funnel equals UNREACHABLE_CUSTOMERS.
export const REACHABILITY_FUNNEL = [
  { id: 'all', label: 'All customers', count: 52400, color: '#4B0FD0' },
  { id: 'contact', label: 'Have phone or email', count: 48000, color: '#5B1FE0' },
  { id: 'valid', label: 'Contact is valid', count: 46300, color: '#8B5CF6' },
  { id: 'ready', label: 'Ready for campaigns', count: 41900, color: '#EA6A1E' },
];

export const UNREACHABLE_REASONS = [
  { id: 'no-contact', count: 4400, title: 'have no phone or email', text: 'Ask them to follow you and give consent for updates', action: 'Send a follow invite', to: '/campaigns/create' },
  { id: 'opted-out', count: 4400, title: 'opted out', text: 'You cannot message them. Review why they left.', action: 'View list', to: '/customer-engagement/customers' },
  { id: 'invalid', count: 1700, title: 'have an invalid number or email', text: 'Correct or remove these.', action: 'Fix contacts', to: '/customer-engagement/customers' },
];

export const CHANNEL_REACH = [
  { id: 'sms', label: 'SMS', count: 38500 },
  { id: 'email', label: 'Email', count: 17200 },
  { id: 'both', label: 'Both', count: 13800 },
];

export const FULL_NAME_CUSTOMERS = 51400;

export const UNREACHABLE_CUSTOMERS = 10500;

const sumCount = (ids) =>
  CUSTOMER_HEALTH_GROUPS.filter((group) => ids.includes(group.id)).reduce(
    (total, group) => total + group.count,
    0,
  );
const trendTotal = (point) => point.healthy + point.attention + point.lost;
const latestTrend = CUSTOMER_BASE_TREND_BY_YEAR[CUSTOMER_TREND_YEARS[0]];
const firstPoint = latestTrend[6]; // July of the latest year, the banner's "since" baseline
const lastPoint = latestTrend[latestTrend.length - 1];
const totalCustomers = CUSTOMER_HEALTH_GROUPS.reduce((total, group) => total + group.count, 0);

export const CUSTOMER_SUMMARY = {
  total: totalCustomers,
  growthPercent: Math.round(((trendTotal(lastPoint) - trendTotal(firstPoint)) / trendTotal(firstPoint)) * 100),
  since: 'July',
  healthyPercent: Math.round((sumCount(HEALTHY_GROUP_IDS) / totalCustomers) * 100),
  atRisk: CUSTOMER_HEALTH_GROUPS.find((group) => group.id === 'at-risk').count,
  unreachable: UNREACHABLE_CUSTOMERS,
  unreachableRatio: `1 in ${Math.round(totalCustomers / UNREACHABLE_CUSTOMERS)}`,
};

export const CUSTOMER_HEALTH_METRICS = [
  {
    id: 'total',
    label: 'Total Customers',
    value: '52k',
    change: 0.5,
    icon: 'users',
    accent: 'bg-[#EDE8F8] text-primary',
    bar: 'from-primary to-[#6B4FE0]',
  },
  {
    id: 'new',
    label: 'New Customers',
    value: '52k',
    change: 0.5,
    icon: 'userPlus',
    accent: 'bg-[#E8F8EF] text-[#1F9D55]',
    bar: 'from-[#1F9D55] to-[#34D399]',
  },
  {
    id: 'active',
    label: 'Active Customers',
    value: '52k',
    change: 0.5,
    icon: 'userCheck',
    accent: 'bg-[#E8F4FC] text-[#2E7DAD]',
    bar: 'from-[#2E7DAD] to-[#5B9FD4]',
  },
  {
    id: 'inactive',
    label: 'Inactive Customers',
    value: '52k',
    change: 0.5,
    icon: 'userMinus',
    accent: 'bg-[#FFF4E8] text-[#E67E22]',
    bar: 'from-[#E67E22] to-[#F5A623]',
  },
  {
    id: 'growth',
    label: 'Customer Growth Rate',
    value: '15%',
    change: 0.5,
    icon: 'trending',
    accent: 'bg-[#EDE8F8] text-primary',
    bar: 'from-primary to-[#6B4FE0]',
  },
];

const funnelCount = (id) => REACHABILITY_FUNNEL.find((step) => step.id === id).count;
const channelCount = (id) => CHANNEL_REACH.find((channel) => channel.id === id).count;
const share = (count) => (count / totalCustomers) * 100;

export const CONTACTABILITY_SUMMARY = {
  total: totalCustomers,
  ready: funnelCount('ready'),
  readyPercent: Math.round(share(funnelCount('ready'))),
  sms: channelCount('sms'),
  smsPercent: share(channelCount('sms')),
  email: channelCount('email'),
  emailPercent: share(channelCount('email')),
  lost: totalCustomers - funnelCount('ready'),
  lostPercent: Math.round(share(totalCustomers - funnelCount('ready'))),
  invalid: UNREACHABLE_REASONS.find((reason) => reason.id === 'invalid').count,
  fullName: FULL_NAME_CUSTOMERS,
  fullNamePercent: Math.round(share(FULL_NAME_CUSTOMERS)),
};

// Data quality. Placeholder figures, kept consistent with the customer base and channel reach above.
export const PROFILE_FIELD_COMPLETENESS = [
  { id: 'email', label: 'Email', percent: 33 },
  { id: 'religion', label: 'Religion', percent: 38 },
  { id: 'address', label: 'Residential address', percent: 41 },
  { id: 'dob', label: 'Date of birth', percent: 54 },
  { id: 'location', label: 'Residential location', percent: 61 },
  { id: 'region', label: 'Region', percent: 76 },
  { id: 'gender', label: 'Gender', percent: 88 },
  { id: 'phone', label: 'Phone number', percent: 91 },
  { id: 'age', label: 'Age range', percent: 92 },
  { id: 'name', label: 'Full name', percent: 98 },
];

const COMPLETE_PROFILES = 29700;
const INVALID_PHONES = 1280;
const INVALID_EMAILS = 410;
const DUPLICATE_CUSTOMERS = 640;

export const DATA_QUALITY_SUMMARY = {
  fieldCount: PROFILE_FIELD_COMPLETENESS.length,
  averageCompleteness: Math.round(
    PROFILE_FIELD_COMPLETENESS.reduce((sum, field) => sum + field.percent, 0) /
      PROFILE_FIELD_COMPLETENESS.length,
  ),
  total: totalCustomers,
  completeProfiles: COMPLETE_PROFILES,
  incompleteProfiles: totalCustomers - COMPLETE_PROFILES,
  completeProfilesPercent: Math.round(share(COMPLETE_PROFILES)),
  duplicates: DUPLICATE_CUSTOMERS,
  duplicatesPercent: share(DUPLICATE_CUSTOMERS),
  invalidPhones: INVALID_PHONES,
  invalidEmails: INVALID_EMAILS,
  invalidContacts: INVALID_PHONES + INVALID_EMAILS,
  noEmail: totalCustomers - channelCount('email'),
};

// Customer distribution. Placeholder figures that each sum to the 52,400-customer base.
// `growth` is % change over six months; `aggregate` rows ("Others", "Not given") are
// excluded when picking the biggest / fastest-growing entry.
export const DISTRIBUTION_SECTIONS = {
  region: {
    title: 'Region',
    subtitle: 'Share of customers and growth over six months.',
    rows: [
      { label: 'Greater Accra', count: 19900, growth: 9 },
      { label: 'Ashanti', count: 11000, growth: 18 },
      { label: 'Central', count: 6300, growth: 22 },
      { label: 'Western', count: 4700, growth: 8 },
      { label: 'Eastern', count: 3700, growth: 14 },
      { label: 'Others', count: 6800, growth: 14, aggregate: true },
    ],
  },
  city: {
    title: 'City or town',
    subtitle: 'Where customers live.',
    rows: [
      { label: 'Accra', count: 15200, growth: 8 },
      { label: 'Kumasi', count: 8900, growth: 19 },
      { label: 'Takoradi', count: 4200, growth: 7 },
      { label: 'Cape Coast', count: 3700, growth: 25 },
      { label: 'Tamale', count: 2600, growth: 31 },
      { label: 'Others', count: 17800, growth: 12, aggregate: true },
    ],
  },
  age: {
    title: 'Age group',
    subtitle: 'Who is joining.',
    rows: [
      { label: '19–25', count: 16200, growth: 16 },
      { label: '26–30', count: 14100, growth: 14 },
      { label: '31–35', count: 8900, growth: 9 },
      { label: '36–40', count: 4700, growth: 7 },
      { label: '41+', count: 2600, growth: 5 },
      { label: 'Under 18', count: 1600, growth: 10 },
      { label: 'Not given', count: 4300, growth: null, aggregate: true },
    ],
  },
  gender: {
    title: 'Gender',
    subtitle: 'Growth by gender.',
    rows: [
      { label: 'Male', count: 27200, growth: 10 },
      { label: 'Female', count: 18900, growth: 19 },
      { label: 'Not given', count: 6300, growth: 8, aggregate: true },
    ],
  },
};

const namedRows = (key) => DISTRIBUTION_SECTIONS[key].rows.filter((row) => !row.aggregate);
const maxBy = (rows, field) => rows.reduce((best, row) => (row[field] > best[field] ? row : best));
const percentOfBase = (count) => Math.round(share(count));

const biggestRegion = maxBy(namedRows('region'), 'count');
const fastestRegion = maxBy(namedRows('region'), 'growth');
const fastestCity = maxBy(namedRows('city'), 'growth');
const biggestAge = maxBy(namedRows('age'), 'count');
const gender = Object.fromEntries(DISTRIBUTION_SECTIONS.gender.rows.map((row) => [row.label, row]));

export const DISTRIBUTION_SUMMARY = {
  biggestRegion: { ...biggestRegion, percent: percentOfBase(biggestRegion.count) },
  fastestRegion: { ...fastestRegion, percent: percentOfBase(fastestRegion.count) },
  fastestCity: { ...fastestCity, percent: percentOfBase(fastestCity.count) },
  biggestAge: { ...biggestAge, percent: percentOfBase(biggestAge.count) },
  femaleGrowth: gender.Female.growth,
  maleGrowth: gender.Male.growth,
  femaleGrowthMultiple: Math.round(gender.Female.growth / gender.Male.growth),
};

// Churn & retention. Placeholder figures consistent with CUSTOMER_HEALTH_GROUPS.
// Customers lost per month, Jan -> Dec. The rate is lost / that month's base, so it always
// agrees with CUSTOMER_BASE_TREND_BY_YEAR. The latest December feeds CHURN_BY_GROUP below.
const LOST_BY_YEAR = {
  2025: [650, 665, 690, 710, 725, 745, 760, 780, 800, 810, 815, 830],
  2026: [740, 780, 820, 860, 890, 905, 920, 1010, 1040, 1100, 1150, 1180],
};

export const MONTHLY_CHURN_BY_YEAR = Object.fromEntries(
  Object.entries(LOST_BY_YEAR).map(([year, lostRows]) => [
    year,
    lostRows.map((lost, index) => {
      const point = CUSTOMER_BASE_TREND_BY_YEAR[year][index];
      return { month: point.month, lost, rate: (lost / trendTotal(point)) * 100 };
    }),
  ]),
);

const latestChurn = MONTHLY_CHURN_BY_YEAR[CUSTOMER_TREND_YEARS[0]];

// Customers lost this month, by the group they belonged to (sums to the latest month's loss).
export const CHURN_BY_GROUP = [
  { id: 'at-risk', label: 'At-risk', lost: 680 },
  { id: 'new', label: 'New', lost: 130 },
  { id: 'active', label: 'Active', lost: 330 },
  { id: 'loyal', label: 'Loyal', lost: 40 },
];

const RETENTION_RATE_PERCENT = 71;
const RETENTION_CHANGE_PTS = 1.4;
const CHURN_CHANGE_PTS = 0.3;
const WON_BACK = 410;

const groupById = (id) => CUSTOMER_HEALTH_GROUPS.find((group) => group.id === id);
const churnGroups = CHURN_BY_GROUP.map((entry) => {
  const count = groupById(entry.id).count;
  return { ...entry, count, rate: (entry.lost / count) * 100 };
});
const leavingMost = maxBy(churnGroups.filter((group) => group.id !== 'at-risk'), 'rate');
const atRiskGroup = churnGroups.find((group) => group.id === 'at-risk');
const loyalGroup = churnGroups.find((group) => group.id === 'loyal');
const inactiveCount = groupById('inactive').count;
const lostThisMonth = latestChurn[latestChurn.length - 1].lost;

export const CHURN_SUMMARY = {
  retentionPercent: RETENTION_RATE_PERCENT,
  retentionChange: RETENTION_CHANGE_PTS,
  churnRate: (lostThisMonth / totalCustomers) * 100,
  churnChange: CHURN_CHANGE_PTS,
  lostThisMonth,
  atRisk: atRiskGroup.count,
  inactive: inactiveCount,
  inactivePercent: share(inactiveCount),
  groups: churnGroups,
  leavingMost,
  atRiskMultiple: Math.round(atRiskGroup.rate / loyalGroup.rate),
  wonBack: WON_BACK,
  wonBackPercent: (WON_BACK / inactiveCount) * 100,
};

// "Where your customers are heading": each stage plus the action that suits it.
export const CUSTOMER_JOURNEY = [
  { id: 'healthy', label: 'Healthy', count: sumCount(HEALTHY_GROUP_IDS), note: 'Loyal, active and new', action: 'Keep them engaged with rewards', color: '#4B0FD0' },
  { id: 'at-risk', label: 'At-risk', count: groupById('at-risk').count, note: 'Engagement is slowing', action: 'Send an offer now', color: '#EA6A1E' },
  { id: 'inactive', label: 'Inactive', count: inactiveCount, note: 'No activity in 90 days', action: 'Run a win-back campaign', color: '#6B6B80' },
  { id: 'churned', label: 'Churned', count: groupById('churned').count, note: 'Stopped engaging', action: 'Send a last-chance message', color: '#B91C1C' },
];
