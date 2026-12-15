import { ArrowDown, ArrowUp } from 'lucide-react';
import { CUSTOMER_HEALTH_GROUPS, CUSTOMER_SUMMARY } from './reportsAnalyticsData';

const formatPercent = (value) => `${value.toFixed(1)}%`;

function Delta({ delta, good }) {
  const Icon = delta < 0 ? ArrowDown : ArrowUp;

  return (
    <span
      className={`inline-flex w-14 items-center justify-end gap-0.5 text-xs font-semibold tabular-nums ${
        good ? 'text-[#15803D]' : 'text-[#B91C1C]'
      }`}
    >
      <Icon className="h-3 w-3" strokeWidth={2.75} aria-hidden="true" />
      <span className="sr-only">{delta < 0 ? 'down' : 'up'}</span>
      {Math.abs(delta).toFixed(1)}%
    </span>
  );
}

export default function CustomerHealthBreakdown() {
  const total = CUSTOMER_SUMMARY.total;

  return (
    <section className="rounded-sm border border-[#EEF0F4] bg-white p-5 shadow-[0_2px_10px_rgba(11,19,84,0.04)] sm:p-6">
      <h2 className="text-base font-bold text-[#0B1354] sm:text-lg">
        How healthy is your customer base?
      </h2>
      <p className="mt-1 text-sm text-[#717171]">
        Every customer falls into one of six groups based on recent activity.
      </p>

      <div
        className="mt-5 flex h-2.5 w-full overflow-hidden rounded-full"
        role="img"
        aria-label={CUSTOMER_HEALTH_GROUPS.map(
          (group) => `${group.label} ${formatPercent((group.count / total) * 100)}`,
        ).join(', ')}
      >
        {CUSTOMER_HEALTH_GROUPS.map((group) => (
          <span
            key={group.id}
            className="h-full transition-[flex-grow] duration-500"
            style={{ flexGrow: group.count, backgroundColor: group.color }}
            title={`${group.label}: ${group.count.toLocaleString()}`}
          />
        ))}
      </div>

      <ul className="mt-4 divide-y divide-[#F0F2F7]">
        {CUSTOMER_HEALTH_GROUPS.map((group) => (
          <li key={group.id} className="flex items-center gap-3 py-2.5">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: group.color }}
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold leading-tight text-[#0B1354]">{group.label}</p>
              <p className="truncate text-xs text-[#717171]">{group.description}</p>
            </div>
            <p className="shrink-0 text-sm font-bold tabular-nums text-[#0B1354]">
              {group.count.toLocaleString()}
            </p>
            <p className="hidden w-12 shrink-0 text-right text-xs tabular-nums text-[#717171] sm:block">
              {formatPercent((group.count / total) * 100)}
            </p>
            <Delta delta={group.delta} good={group.deltaGood} />
          </li>
        ))}
      </ul>
    </section>
  );
}
