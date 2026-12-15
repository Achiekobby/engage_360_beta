import ReportSummaryHeader, { Figure } from '../../components/customer-engagement/reports/ReportSummaryHeader';
import MetricGrid from '../../components/customer-engagement/reports/MetricGrid';
import ReportActionList from '../../components/customer-engagement/reports/ReportActionList';
import SnapshotHealthCard from '../../components/customer-engagement/snapshot/SnapshotHealthCard';
import SnapshotDailyChart from '../../components/customer-engagement/snapshot/SnapshotDailyChart';
import SnapshotFollowers from '../../components/customer-engagement/snapshot/SnapshotFollowers';
import { SNAPSHOT } from '../../components/customer-engagement/snapshot/snapshotData';

export default function CustomerEngagementSnapshotPage() {
  const s = SNAPSHOT;

  return (
    <main className="mx-auto w-full max-w-8xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
      <div className="space-y-6">
        <ReportSummaryHeader
          title="Weekly Customer Snapshot"
          subtitle="Here is how your customers and followers changed this week."
          rangeOptions={null}
          eyebrow="This week at a glance"
          summary={
            <>
              You gained <Figure>{s.addedThisWeek.toLocaleString()} new customers</Figure> this week and
              now have <Figure>{s.totalCustomers.toLocaleString()}</Figure>.{' '}
              <Figure>{s.atRisk.toLocaleString()}</Figure> are at risk of drifting away, and{' '}
              <Figure>{s.newFollowers.toLocaleString()}</Figure> new followers joined.
            </>
          }
        />

        <MetricGrid
          metrics={[
            { label: 'Total customers', value: s.totalCustomers.toLocaleString(), change: Number(s.addedPercent.toFixed(1)), hint: `+${s.addedThisWeek.toLocaleString()} vs last week`, icon: 'users', tone: 'purple' },
            { label: 'New this week', value: s.newThisWeek.toLocaleString(), change: s.newChange, hint: 'vs last week', icon: 'userPlus', tone: 'green' },
            { label: 'At-risk customers', value: s.atRisk.toLocaleString(), hint: `+${s.atRiskChange} more than last week`, icon: 'alertCircle', tone: 'orange' },
            { label: 'Profiles complete', value: `${s.profilesCompletePercent}%`, hint: `+${s.profilesCompleteChange} pts vs last week`, icon: 'gauge', tone: 'blue' },
          ]}
        />

        <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-[1.1fr_1fr]">
          <SnapshotHealthCard />
          <SnapshotDailyChart />
        </div>

        <SnapshotFollowers />

        <ReportActionList
          title="Do this next"
          subtitle="Based on this week."
          items={[
            {
              id: 'welcome',
              text: `Send a welcome message to this week's ${s.newThisWeek.toLocaleString()} new customers.`,
              action: 'Start campaign',
              to: '/campaigns/create',
            },
            {
              id: 'at-risk',
              text: `${s.atRisk.toLocaleString()} customers are at risk. Send them an offer before they go quiet.`,
              action: 'Create campaign',
              to: '/campaigns/create',
            },
          ]}
        />
      </div>
    </main>
  );
}
