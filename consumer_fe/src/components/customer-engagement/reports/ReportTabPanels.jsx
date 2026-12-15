import { Reveal, StaggerItem, StaggerReveal } from '../../motion';
import MetricCard from '../dashboard/MetricCard';
import MetricGrid from './MetricGrid';
import ReportSummaryHeader, { Figure } from './ReportSummaryHeader';
import ReportActionList from './ReportActionList';
import ReachabilityFunnel from './ReachabilityFunnel';
import ReachByChannel from './ReachByChannel';
import FieldCompleteness from './FieldCompleteness';
import DistributionCard from './DistributionCard';
import CustomerJourney from './CustomerJourney';
import ChurnMonthlyChart from './ChurnMonthlyChart';
import ChurnLeavingBreakdown from './ChurnLeavingBreakdown';
import CustomerBaseTrendChart from './CustomerBaseTrendChart';
import CustomerHealthBreakdown from './CustomerHealthBreakdown';
import {
  CHURN_SUMMARY,
  CONTACTABILITY_SUMMARY,
  CUSTOMER_SUMMARY,
  DATA_QUALITY_SUMMARY,
  DISTRIBUTION_SECTIONS,
  DISTRIBUTION_SUMMARY,
  UNREACHABLE_REASONS,
  CUSTOMER_HEALTH_METRICS,
} from './reportsAnalyticsData';

function CustomerReportTab() {
  const summary = CUSTOMER_SUMMARY;

  return (
    <div className="space-y-6">
      <ReportSummaryHeader
        title="Customer Analytics"
        subtitle="Who your customers are, how healthy your base is, and how many you can reach."
        summary={
          <>
            You have <Figure>{summary.total.toLocaleString()} customers</Figure>, up{' '}
            <Figure>{summary.growthPercent}%</Figure> since {summary.since}.{' '}
            <Figure>{summary.healthyPercent}%</Figure> are healthy, but{' '}
            <Figure>{summary.atRisk.toLocaleString()}</Figure> are at risk of drifting away and{' '}
            <Figure>{summary.unreachableRatio}</Figure> cannot be messaged.
          </>
        }
      />

      <StaggerReveal
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5"
        stagger={0.05}
      >
        {CUSTOMER_HEALTH_METRICS.map((metric) => (
          <StaggerItem key={metric.id}>
            <MetricCard {...metric} />
          </StaggerItem>
        ))}
      </StaggerReveal>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <CustomerHealthBreakdown />
        <CustomerBaseTrendChart />
      </div>

      <ReportActionList
        title="Recommended next steps"
        subtitle="Based on your customer base today."
        items={[
          {
            id: 'win-back',
            text: `Win back the ${summary.atRisk.toLocaleString()} at-risk customers before they go inactive.`,
            action: 'Create campaign',
            to: '/campaigns/create',
          },
          {
            id: 'collect-contacts',
            text: `${summary.unreachable.toLocaleString()} customers have no phone or email. Invite them to share one.`,
            action: 'Send a follow invite',
            to: '/campaigns/create',
          },
        ]}
      />
    </div>
  );
}

function ContactabilityReportTab() {
  const c = CONTACTABILITY_SUMMARY;

  return (
    <div className="space-y-6">
      <ReportSummaryHeader
        title="Contactability & Reachability"
        subtitle="How many of your customers you can actually reach, and on which channel."
        summary={
          <>
            You can message <Figure>{c.ready.toLocaleString()} customers ({c.readyPercent}%)</Figure>{' '}
            today. SMS reaches <Figure>{Math.round(c.smsPercent)}%</Figure> of your base, but email
            reaches only <Figure>{Math.round(c.emailPercent)}%</Figure>.
          </>
        }
      />

      <MetricGrid
        metrics={[
          { label: 'Ready for campaigns', value: c.ready.toLocaleString(), hint: `${c.readyPercent}% of customers`, icon: 'checkCircle', tone: 'green' },
          { label: 'Reachable by SMS', value: c.sms.toLocaleString(), hint: `${c.smsPercent.toFixed(1)}% of customers`, icon: 'smartphone', tone: 'purple' },
          { label: 'Reachable by email', value: c.email.toLocaleString(), hint: `${c.emailPercent.toFixed(1)}% of customers`, icon: 'mail', tone: 'blue' },
          { label: 'Cannot be reached', value: c.lost.toLocaleString(), hint: `${c.lostPercent}% of customers`, icon: 'userMinus', tone: 'orange' },
        ]}
      />

      <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-2">
        <ReachabilityFunnel />
        <ReportActionList
          title={`Why ${c.lost.toLocaleString()} cannot be reached`}
          subtitle="The three reasons, biggest first."
          items={UNREACHABLE_REASONS.map((reason) => ({
            ...reason,
            title: `${reason.count.toLocaleString()} ${reason.title}`,
          }))}
        />
        <ReachByChannel />
        <ReportActionList
          title="Recommended next steps"
          subtitle="Based on your customer base today."
          items={[
            {
              id: 'email-field',
              text: `Email reaches only ${Math.round(c.emailPercent)}%. Add an email field to your lead generation campaign.`,
              action: 'Create campaign',
              to: '/campaigns/create',
            },
            {
              id: 'fix-invalid',
              text: `Fix or remove ${c.invalid.toLocaleString()} invalid contacts to protect your sender reputation.`,
              action: 'Fix contacts',
              to: '/customer-engagement/customers',
            },
          ]}
        />
      </div>
    </div>
  );
}

function DataQualityReportTab() {
  const q = DATA_QUALITY_SUMMARY;
  const customersPage = '/customer-engagement/customers';

  return (
    <div className="space-y-6">
      <ReportSummaryHeader
        title="Data Quality"
        subtitle="How complete and clean your customer records are, and what to fix first."
        summary={
          <>
            Your customer data is <Figure>{q.averageCompleteness}% complete</Figure>.{' '}
            <Figure>{q.invalidContacts.toLocaleString()}</Figure> contacts are invalid and{' '}
            <Figure>{q.duplicates.toLocaleString()}</Figure> customers appear twice, which wastes
            messages and skews your reports.
          </>
        }
      />

      <MetricGrid
        metrics={[
          { label: 'Average completeness', value: `${q.averageCompleteness}%`, hint: `across ${q.fieldCount} profile fields`, icon: 'gauge', tone: 'purple' },
          { label: 'Complete profiles', value: `${q.completeProfilesPercent}%`, hint: `${q.completeProfiles.toLocaleString()} of ${q.total.toLocaleString()} customers`, icon: 'userCheck', tone: 'green' },
          { label: 'Duplicate customers', value: q.duplicates.toLocaleString(), hint: `${q.duplicatesPercent.toFixed(1)}% of your base`, icon: 'copy', tone: 'orange' },
          { label: 'Invalid contacts', value: q.invalidContacts.toLocaleString(), hint: `${q.invalidPhones.toLocaleString()} phones · ${q.invalidEmails.toLocaleString()} emails`, icon: 'alertCircle', tone: 'orange' },
        ]}
      />

      <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-2">
        <ReportActionList
          title="Fix these first"
          subtitle="Ranked by how much they hurt your campaigns."
          items={[
            {
              id: 'phones',
              title: `${q.invalidPhones.toLocaleString()} invalid phone numbers`,
              text: 'Messages to these fail and waste credits.',
              action: 'Review numbers',
              to: customersPage,
            },
            {
              id: 'duplicates',
              title: `${q.duplicates.toLocaleString()} duplicate customers`,
              text: 'These people may get every message twice.',
              action: 'Merge duplicates',
              to: customersPage,
            },
            {
              id: 'no-email',
              title: `${q.noEmail.toLocaleString()} customers have no email`,
              text: 'You can only reach them by SMS.',
              action: 'Invite to follow',
              to: '/campaigns/create',
            },
            {
              id: 'emails',
              title: `${q.invalidEmails.toLocaleString()} invalid email addresses`,
              text: 'Emails to these bounce.',
              action: 'Review emails',
              to: customersPage,
            },
          ]}
        />
        <FieldCompleteness />
      </div>

      <ReportActionList
        title="Recommended next steps"
        subtitle="Based on your customer base today."
        items={[
          {
            id: 'clean-numbers',
            text: `Remove the ${q.invalidPhones.toLocaleString()} invalid numbers so you stop paying to message them.`,
            action: 'Clean up numbers',
            to: customersPage,
          },
          {
            id: 'merge',
            text: `Merge the ${q.duplicates.toLocaleString()} duplicates so each customer is counted and messaged once.`,
            action: 'Merge duplicates',
            to: customersPage,
          },
        ]}
      />
    </div>
  );
}

function DistributionReportTab() {
  const d = DISTRIBUTION_SUMMARY;

  return (
    <div className="space-y-6">
      <ReportSummaryHeader
        title="Customer Distribution"
        subtitle="Where your customers are, who they are, and where you are growing."
        summary={
          <>
            <Figure>{d.biggestRegion.label}</Figure> holds{' '}
            <Figure>{d.biggestRegion.percent}%</Figure> of your customers, but{' '}
            <Figure>{d.fastestRegion.label}</Figure> is growing fastest at{' '}
            <Figure>{d.fastestRegion.growth}%</Figure>. Female customers are growing about{' '}
            <Figure>{d.femaleGrowthMultiple}x</Figure> faster than male.
          </>
        }
      />

      <MetricGrid
        metrics={[
          { label: 'Biggest region', value: d.biggestRegion.label, hint: `${d.biggestRegion.percent}% of customers`, change: d.biggestRegion.growth, icon: 'mapPin', tone: 'purple' },
          { label: 'Fastest-growing region', value: d.fastestRegion.label, hint: `${d.fastestRegion.percent}% of customers`, change: d.fastestRegion.growth, icon: 'trending', tone: 'green' },
          { label: 'Fastest-growing city', value: d.fastestCity.label, hint: `${d.fastestCity.percent}% of customers`, change: d.fastestCity.growth, icon: 'mapPin', tone: 'blue' },
          { label: 'Biggest age group', value: d.biggestAge.label, hint: `${d.biggestAge.percent}% of customers`, change: d.biggestAge.growth, icon: 'users', tone: 'purple' },
        ]}
      />

      <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-2">
        {Object.entries(DISTRIBUTION_SECTIONS).map(([key, section]) => (
          <DistributionCard key={key} {...section} />
        ))}
      </div>

      <ReportActionList
        title="Recommended next steps"
        subtitle="Based on your customer base today."
        items={[
          {
            id: 'local-campaign',
            text: `Run a local campaign in ${d.fastestRegion.label} Region and ${d.fastestCity.label}, where growth is fastest.`,
            action: 'Create campaign',
            to: '/campaigns/create',
          },
          {
            id: 'gender-offers',
            text: `Female customers are growing about ${d.femaleGrowthMultiple}x faster (${d.femaleGrowth}% vs ${d.maleGrowth}%). Check your offers appeal to them.`,
            action: 'View customers',
            to: '/customer-engagement/customers',
          },
        ]}
      />
    </div>
  );
}

function ChurnRetentionReportTab() {
  const c = CHURN_SUMMARY;

  return (
    <div className="space-y-6">
      <ReportSummaryHeader
        title="Churn & Retention"
        subtitle="Who is staying, who is leaving, and who you can still win back."
        summary={
          <>
            <Figure>{c.retentionPercent}%</Figure> of your customers stay engaged after 90 days. You
            lost <Figure>{c.lostThisMonth.toLocaleString()}</Figure> this month, and{' '}
            <Figure>{c.atRisk.toLocaleString()}</Figure> more are showing signs of leaving.
          </>
        }
      />

      <MetricGrid
        metrics={[
          { label: 'Retention rate', value: `${c.retentionPercent}%`, hint: `+${c.retentionChange} pts vs previous period`, icon: 'userCheck', tone: 'green' },
          { label: 'Monthly churn', value: `${c.churnRate.toFixed(1)}%`, hint: `${c.lostThisMonth.toLocaleString()} customers lost · +${c.churnChange} pts`, icon: 'userMinus', tone: 'orange' },
          { label: 'At-risk customers', value: c.atRisk.toLocaleString(), hint: 'Could be lost next', icon: 'alertCircle', tone: 'orange' },
          { label: 'Inactive customers', value: c.inactive.toLocaleString(), hint: `${c.inactivePercent.toFixed(1)}% of your base · no activity in 90 days`, icon: 'phoneOff', tone: 'blue' },
        ]}
      />

      <CustomerJourney />

      <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-[1.15fr_1fr]">
        <ChurnMonthlyChart />
        <ChurnLeavingBreakdown />
      </div>

      <ReportActionList
        title="Recommended next steps"
        subtitle="Based on your customer base today."
        items={[
          {
            id: 'offer',
            text: `Send an offer to the ${c.atRisk.toLocaleString()} at-risk customers before they go inactive.`,
            action: 'Create campaign',
            to: '/campaigns/create',
          },
          {
            id: 'welcome',
            text: `${c.leavingMost.label} customers leave most (${c.leavingMost.rate.toFixed(1)}%). Add a welcome message in their first week.`,
            action: 'Set up welcome',
            to: '/customer-engagement/automations/welcome/settings',
          },
          {
            id: 'win-back',
            text: `Run a win-back campaign for the ${c.inactive.toLocaleString()} inactive customers.`,
            action: 'Create campaign',
            to: '/campaigns/create',
          },
        ]}
      />
    </div>
  );
}

const TAB_PANELS = {
  customer: CustomerReportTab,
  contactability: ContactabilityReportTab,
  'data-quality': DataQualityReportTab,
  distribution: DistributionReportTab,
  'churn-retention': ChurnRetentionReportTab,
};

export default function ReportTabPanels({ activeTab }) {
  const Panel = TAB_PANELS[activeTab] || CustomerReportTab;

  return (
    <Reveal variant="fadeUp" amount={0.12} key={activeTab}>
      <Panel />
    </Reveal>
  );
}
