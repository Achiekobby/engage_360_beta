import { CUSTOMER_HEALTH_GROUPS } from '../reports/reportsAnalyticsData';
import { PROFILE_ANALYTICS } from '../../profile/profileAnalyticsData';

// Weekly snapshot. Placeholder figures, consistent with the report data: the per-group
// weekly changes and the daily signups both sum to the same 480 new customers.
const WEEKLY_GROUP_CHANGE = { loyal: 40, active: 130, new: 95, 'at-risk': 120, inactive: 20, churned: 75 };

// Groups you want smaller: growth there is bad news and is highlighted orange.
const UNWANTED_GROWTH = new Set(['at-risk', 'inactive', 'churned']);

export const SNAPSHOT_GROUPS = CUSTOMER_HEALTH_GROUPS.map((group) => ({
  ...group,
  change: WEEKLY_GROUP_CHANGE[group.id],
  growthIsBad: UNWANTED_GROWTH.has(group.id),
}));

export const NEW_CUSTOMERS_BY_DAY = [
  { day: 'Mon', count: 88 },
  { day: 'Tue', count: 92 },
  { day: 'Wed', count: 81 },
  { day: 'Thu', count: 76 },
  { day: 'Fri', count: 69 },
  { day: 'Sat', count: 38 },
  { day: 'Sun', count: 36 },
];

const sum = (rows, field) => rows.reduce((total, row) => total + row[field], 0);
const totalCustomers = sum(CUSTOMER_HEALTH_GROUPS, 'count');
const newThisWeek = sum(NEW_CUSTOMERS_BY_DAY, 'count');
const busiest = [...NEW_CUSTOMERS_BY_DAY].sort((a, b) => b.count - a.count).slice(0, 2);
const newFollowers = 520;
const unfollows = 105;

export const SNAPSHOT = {
  totalCustomers,
  addedThisWeek: newThisWeek,
  addedPercent: (newThisWeek / (totalCustomers - newThisWeek)) * 100,
  newThisWeek,
  newChange: 6,
  atRisk: SNAPSHOT_GROUPS.find((group) => group.id === 'at-risk').count,
  atRiskChange: WEEKLY_GROUP_CHANGE['at-risk'],
  profilesCompletePercent: 57,
  profilesCompleteChange: 0.4,
  busiestDays: busiest.map((point) => point.day),
  peakDay: busiest[0].day,
  followers: PROFILE_ANALYTICS.followers,
  messageable: PROFILE_ANALYTICS.messageable,
  messageablePercent: PROFILE_ANALYTICS.messageablePercent,
  newFollowers,
  newFollowersChange: 8,
  unfollows,
  netFollowers: newFollowers - unfollows,
  unfollowRatio: Math.round(newFollowers / unfollows),
  smsSubscribers: PROFILE_ANALYTICS.smsSubscribers,
  smsChange: 0.4,
  emailSubscribers: PROFILE_ANALYTICS.emailSubscribers,
  emailChange: 0.5,
};
