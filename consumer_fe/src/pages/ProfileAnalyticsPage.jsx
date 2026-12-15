import { useState } from 'react';
import ReportSummaryHeader, { Figure } from '../components/customer-engagement/reports/ReportSummaryHeader';
import MetricGrid from '../components/customer-engagement/reports/MetricGrid';
import ReportActionList from '../components/customer-engagement/reports/ReportActionList';
import ProfileActionBreakdown from '../components/profile/ProfileActionBreakdown';
import FollowerReachCard from '../components/profile/FollowerReachCard';
import FollowerChangeChart from '../components/profile/FollowerChangeChart';
import SubscribersCard from '../components/profile/SubscribersCard';
import { PROFILE_ANALYTICS, PROFILE_RANGE_OPTIONS } from '../components/profile/profileAnalyticsData';

const DEFAULT_RANGE = '30d';
const MS_PER_DAY = 86_400_000;
const shortDate = (date) => date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

/** "14 Nov to 13 Dec" for a preset or custom range ending today. */
function periodLabel({ id, from, to }) {
  if (id === 'custom' && from && to) {
    return `${shortDate(new Date(`${from}T00:00:00`))} to ${shortDate(new Date(`${to}T00:00:00`))}`;
  }
  const days = PROFILE_RANGE_OPTIONS.find((option) => option.id === id)?.days ?? 30;
  const end = new Date();
  return `${shortDate(new Date(end.getTime() - (days - 1) * MS_PER_DAY))} to ${shortDate(end)}`;
}

export default function ProfileAnalyticsPage() {
  const a = PROFILE_ANALYTICS;
  const [range, setRange] = useState({ id: DEFAULT_RANGE });
  const rangeDays = PROFILE_RANGE_OPTIONS.find((option) => option.id === range.id)?.days;
  const comparison = rangeDays ? `vs previous ${rangeDays} days` : 'vs previous period';

  return (
    <div className="space-y-6">
      <ReportSummaryHeader
        title="Profile Analytics"
        subtitle="See how customers find your profile, what they do next, and how many followers you can reach."
        rangeOptions={PROFILE_RANGE_OPTIONS}
        defaultRangeId={DEFAULT_RANGE}
        onRangeChange={setRange}
        eyebrowSuffix={periodLabel(range)}
        summary={
          <>
            Your profile was viewed <Figure>{a.views.toLocaleString()}</Figure> times and{' '}
            <Figure>{a.actions.toLocaleString()}</Figure> people took action. You gained a net{' '}
            <Figure>{a.net.toLocaleString()}</Figure> followers, and{' '}
            <Figure>{a.messageablePercent}%</Figure> of your followers can be reached by SMS or email.
          </>
        }
      />

      <MetricGrid
        metrics={[
          { label: 'Profile views', value: a.views.toLocaleString(), change: a.viewsChange, hint: comparison, icon: 'eye', tone: 'purple' },
          { label: 'People who took action', value: a.actions.toLocaleString(), change: a.actionChange, hint: `${a.actionRate.toFixed(1)}% of views`, icon: 'pointer', tone: 'green' },
          { label: 'Total followers', value: a.followers.toLocaleString(), change: a.followersChange, hint: `+${a.net.toLocaleString()} net`, icon: 'users', tone: 'blue' },
          { label: 'Followers you can message', value: a.messageable.toLocaleString(), change: a.messageableChange, hint: `${a.messageablePercent}% of followers`, icon: 'smartphone', tone: 'purple' },
        ]}
      />

      <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-[1.35fr_1fr]">
        <ProfileActionBreakdown />
        <FollowerReachCard />
        <FollowerChangeChart />
        <SubscribersCard />
      </div>

      <ReportActionList
        title="Recommended next steps"
        subtitle="Based on how your profile performed."
        items={[
          {
            id: 'whatsapp',
            text: `${a.topAction.label.replace(/ chats$/, '')} is your top action. Add a "Message us on WhatsApp" link to your next campaign.`,
            action: 'Create campaign',
            to: '/campaigns/create',
          },
          ...a.fallingActions.map((action) => ({
            id: `fix-${action.id}`,
            text: `${action.label} fell ${Math.abs(action.growth).toFixed(1)}%. Check your phone number and opening hours.`,
            action: 'Edit profile',
            to: '/profile',
          })),
        ]}
      />
    </div>
  );
}
