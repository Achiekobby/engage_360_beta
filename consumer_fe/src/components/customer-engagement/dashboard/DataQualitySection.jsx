import { useMemo } from 'react';
import { Tags } from 'lucide-react';
import { Reveal, StaggerItem, StaggerReveal } from '../../motion';
import { useContactTagStatistics } from '../../../hooks/useContactTagStatistics';
import SectionHeader from './SectionHeader';
import MetricCard from './MetricCard';
import { CUSTOMER_TAG_METRICS } from './customerDashboardData';

function formatCount(value) {
  return Number(value || 0).toLocaleString();
}

export default function DataQualitySection() {
  const { tags, isPending, isError, error, refetch } = useContactTagStatistics();

  const metrics = useMemo(() => {
    const byValue = new Map((tags || []).map((tag) => [tag.value, tag]));

    return CUSTOMER_TAG_METRICS.map((metric) => {
      const tag = byValue.get(metric.id);
      return {
        ...metric,
        value: tags ? formatCount(tag?.count) : '—',
        change: tags ? (tag?.change ?? null) : null,
        hint: isPending ? 'Loading…' : 'Current tag',
      };
    });
  }, [tags, isPending]);

  return (
    <section className="border-t border-[#EEF0F4] pt-6 sm:pt-7">
      <Reveal variant="fadeUp" amount={0.15}>
        <SectionHeader
          icon={Tags}
          title="Customer tags"
          subtitle="Every contact has one tag. These counts come from that field."
        />
      </Reveal>

      {isError ? (
        <div className="mt-4 flex flex-col items-start gap-3 rounded-sm border border-[#F5D0D0] bg-[#FFF7F7] px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-[#B42318]">
            {error?.message || 'Customer tag statistics could not be loaded.'}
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
        className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5"
        stagger={0.06}
      >
        {metrics.map((metric) => (
          <StaggerItem key={metric.id}>
            <MetricCard {...metric} />
          </StaggerItem>
        ))}
      </StaggerReveal>
    </section>
  );
}
