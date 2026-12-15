import { ArrowUp } from 'lucide-react';
import { CUSTOMER_SUMMARY } from './reportsAnalyticsData';

// Bars are scaled against the largest row, leaving room so the longest bar never fills the track.
const MAX_BAR_PERCENT = 82;

export default function DistributionCard({ title, subtitle, rows }) {
  const total = CUSTOMER_SUMMARY.total;
  const maxCount = Math.max(...rows.map((row) => row.count));
  // The fastest-growing row is highlighted orange.
  const fastestGrowth = Math.max(...rows.filter((row) => row.growth != null).map((row) => row.growth));

  return (
    <section className="rounded-sm border border-[#EEF0F4] bg-white p-5 shadow-[0_2px_10px_rgba(11,19,84,0.04)] sm:p-6">
      <h2 className="text-base font-bold text-[#0B1354] sm:text-lg">{title}</h2>
      <p className="mt-1 text-sm text-[#717171]">{subtitle}</p>

      <ul className="mt-5 space-y-3">
        {rows.map((row) => {
          const percent = Math.round((row.count / total) * 100);
          const fastest = row.growth != null && row.growth === fastestGrowth;

          return (
            <li
              key={row.label}
              className="grid grid-cols-[5.5rem_1fr_auto] items-center gap-3 text-sm sm:grid-cols-[7rem_1fr_9.5rem]"
            >
              <span className="truncate text-[#0B1354]" title={row.label}>
                {row.label}
              </span>
              <div
                className="h-2.5 overflow-hidden rounded-full bg-[#F7F5FD]"
                role="img"
                aria-label={`${row.label}: ${row.count.toLocaleString()} customers, ${percent}%${
                  fastest ? ', fastest growing' : ''
                }`}
              >
                <div
                  className={`h-full rounded-full transition-[width] duration-700 ease-out motion-reduce:transition-none ${
                    fastest ? 'bg-[#EA6A1E]' : 'bg-[#4B0FD0]'
                  }`}
                  style={{ width: `${(row.count / maxCount) * MAX_BAR_PERCENT}%` }}
                />
              </div>
              <span className="flex items-center justify-end gap-1.5 tabular-nums text-[#717171]">
                <strong className="font-bold text-[#0B1354]">{row.count.toLocaleString()}</strong>
                <span>· {percent}%</span>
                {row.growth != null ? (
                  <span className="inline-flex w-12 items-center justify-end gap-0.5 text-xs font-semibold text-[#15803D]">
                    <ArrowUp className="h-3 w-3" strokeWidth={2.75} aria-hidden="true" />
                    {row.growth}%
                  </span>
                ) : (
                  <span className="w-12" aria-hidden="true" />
                )}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
