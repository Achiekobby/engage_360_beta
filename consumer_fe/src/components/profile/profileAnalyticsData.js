// Profile analytics. Placeholder figures for the 30-day view, internally consistent:
// actions sum to the people who acted, follower segments sum to the total, weekly
// gains/losses sum to the period totals, and subscribers equal their segment sums.
export const PROFILE_RANGE_OPTIONS = [
  { id: '7d', label: '7 days', days: 7 },
  { id: '30d', label: '30 days', days: 30 },
  { id: '90d', label: '90 days', days: 90 },
  { id: 'custom', label: 'Custom' },
];

export const PROFILE_VIEWS = 34676;
export const PROFILE_VIEWS_CHANGE = 3;
export const TOTAL_FOLLOWERS = 150672;
export const FOLLOWERS_CHANGE = 1.2;

// `growth` is % change vs the previous period.
export const PROFILE_ACTIONS = [
  { id: 'whatsapp', label: 'WhatsApp chats', count: 2666, growth: 2.1 },
  { id: 'website', label: 'Website visits', count: 2106, growth: 1.8 },
  { id: 'social', label: 'Social visits', count: 1428, growth: 2.1 },
  { id: 'calls', label: 'Calls', count: 1120, growth: -0.8 },
];

export const FOLLOWER_REACH = [
  { id: 'both', label: 'SMS and email', count: 15393, color: '#8B5CF6' },
  { id: 'sms', label: 'SMS only', count: 83027, color: '#4B0FD0' },
  { id: 'email', label: 'Email only', count: 6147, color: '#C4B0F7' },
  { id: 'none', label: 'No consent', count: 46105, color: '#E4E4EA' },
];

export const FOLLOWER_WEEKS = [
  { label: 'Nov 14–20', gained: 510, lost: 130 },
  { label: 'Nov 21–27', gained: 600, lost: 85 },
  { label: 'Nov 28–Dec 4', gained: 550, lost: 100 },
  { label: 'Dec 5–13', gained: 600, lost: 141 },
];

const sum = (rows, field) => rows.reduce((total, row) => total + row[field], 0);
const reach = (id) => FOLLOWER_REACH.find((segment) => segment.id === id).count;
const percent = (part, whole) => (part / whole) * 100;

const peopleWhoActed = sum(PROFILE_ACTIONS, 'count');
const gained = sum(FOLLOWER_WEEKS, 'gained');
const lost = sum(FOLLOWER_WEEKS, 'lost');
const messageable = reach('both') + reach('sms') + reach('email');

export const PROFILE_ANALYTICS = {
  views: PROFILE_VIEWS,
  viewsChange: PROFILE_VIEWS_CHANGE,
  actions: peopleWhoActed,
  actionRate: percent(peopleWhoActed, PROFILE_VIEWS),
  actionChange: 4.2,
  followers: TOTAL_FOLLOWERS,
  followersChange: FOLLOWERS_CHANGE,
  gained,
  lost,
  net: gained - lost,
  gainedPerLost: Math.round(gained / lost),
  messageable,
  messageablePercent: Math.round(percent(messageable, TOTAL_FOLLOWERS)),
  messageableChange: 1.8,
  noConsent: reach('none'),
  smsSubscribers: reach('both') + reach('sms'),
  smsChange: 1.8,
  emailSubscribers: reach('both') + reach('email'),
  emailChange: 2.1,
  unfollowsChange: 3,
  unfollowShare: Math.round(percent(lost, gained)),
  topAction: PROFILE_ACTIONS.reduce((best, action) => (action.count > best.count ? action : best)),
  fallingActions: PROFILE_ACTIONS.filter((action) => action.growth < 0),
};
