import { useMemo } from 'react';
import { ArrowRight, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Reveal, StaggerItem, StaggerReveal } from '../../motion';
import { useContactStatistics } from '../../../hooks/useContactStatistics';
import { CUSTOMER_ENGAGEMENT_BASE } from '../customerEngagementNavData';
import SectionHeader from './SectionHeader';
import MetricCard from './MetricCard';
import { CUSTOMER_OVERVIEW_METRICS } from './customerDashboardData';

function formatCount(value) {
  return Number(value || 0).toLocaleString();
}

export default function CustomerOverviewSection() {
  const { statistics, isPending, isError, error, refetch } = useContactStatistics();

  const metrics = useMemo(() => {
    const count = (value) => (statistics ? formatCount(value) : '—');
    const hints = {
      total: 'All contacts',
      new: 'Tagged as new',
      active: 'Not on do not disturb',
      inactive: 'Marked do not disturb',
    };

    return CUSTOMER_OVERVIEW_METRICS.map((metric) => {
      const valueById = {
        total: statistics?.totalCustomers,
        new: statistics?.newCustomers,
        active: statistics?.activeCustomers,
        inactive: statistics?.inactiveCustomers,
      };
      return {
        ...metric,
        value: count(valueById[metric.id]),
        change: null,
        hint: hints[metric.id] || '',
      };
    });
  }, [statistics]);

  return (
    <section>
      <Reveal variant="fadeUp" amount={0.15}>
        <SectionHeader
          icon={Users}
          title="Customer Overview"
          subtitle="Understanding your customers at a glance"
          action={
            <Link
              to={`${CUSTOMER_ENGAGEMENT_BASE}/customers`}
              className="group inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-sm bg-primary px-5 py-3 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(58,16,205,0.34)] transition-all hover:bg-[#320EB8] hover:shadow-[0_12px_28px_rgba(58,16,205,0.42)] sm:w-auto"
            >
              Manage customers
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                strokeWidth={2.25}
              />
            </Link>
          }
        />
      </Reveal>

      {isError ? (
        <div className="mt-4 flex flex-col items-start gap-3 rounded-sm border border-[#F5D0D0] bg-[#FFF7F7] px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-[#B42318]">
            {error?.message || 'Customer statistics could not be loaded.'}
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="cursor-pointer rounded-sm border border-[#F5D0D0] bg-white px-3 py-2 text-sm font-semibold text-[#B42318]"
          >
            Try again
          </button>
        </div>
      ) : null}

      <StaggerReveal
        className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
        stagger={0.06}
      >
        {metrics.map((metric) => (
          <StaggerItem key={metric.id}>
            <MetricCard {...metric} hint={isPending ? 'Loading…' : metric.hint} />
          </StaggerItem>
        ))}
      </StaggerReveal>
    </section>
  );
}
