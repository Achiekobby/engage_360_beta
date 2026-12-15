import { useState } from 'react';
import YearSelect from './YearSelect';
import { CUSTOMER_TREND_YEARS, MONTHLY_CHURN_BY_YEAR } from './reportsAnalyticsData';

// Plot area height in rem; bars scale against the tallest month of the selected year.
const PLOT_HEIGHT_REM = 9;

export default function ChurnMonthlyChart() {
  const [year, setYear] = useState(CUSTOMER_TREND_YEARS[0]);
  const points = MONTHLY_CHURN_BY_YEAR[year];
  const max = Math.max(...points.map((point) => point.lost));
  const first = points[0].rate;
  const last = points[points.length - 1].rate;
  const trend = last > first ? 'crept up' : last < first ? 'come down' : 'held steady';

  return (
    <section className="rounded-sm border border-[#EEF0F4] bg-white p-5 shadow-[0_2px_10px_rgba(11,19,84,0.04)] sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-base font-bold text-[#0B1354] sm:text-lg">Customers lost each month</h2>
          <p className="mt-1 text-sm text-[#717171]">
            Churn has {trend} from {first.toFixed(1)}% in January to {last.toFixed(1)}% in December{' '}
            {year}.
          </p>
        </div>
        <YearSelect value={year} years={CUSTOMER_TREND_YEARS} onChange={setYear} />
      </div>

      {/* Twelve columns need room: scroll sideways on narrow screens rather than squash labels. */}
      <div className="mt-6 overflow-x-auto pb-1">
        <ul className="grid min-w-[34rem] grid-cols-12 items-end gap-1.5">
          {points.map((point) => (
            <li key={point.month} className="flex flex-col items-center">
              <span className="text-xs font-bold tabular-nums text-[#0B1354]">
                {point.lost.toLocaleString()}
              </span>
              <div
                className="mt-1.5 flex w-full max-w-[2.25rem] items-end border-b border-[#EEF0F4]"
                style={{ height: `${PLOT_HEIGHT_REM}rem` }}
                role="img"
                aria-label={`${point.month} ${year}: ${point.lost.toLocaleString()} customers lost, ${point.rate.toFixed(1)}% churn`}
              >
                <div
                  className="w-full rounded-t-sm bg-[#EA6A1E] transition-[height] duration-500 ease-out motion-reduce:transition-none"
                  style={{ height: `${(point.lost / max) * 100}%` }}
                />
              </div>
              <span className="mt-2 text-xs text-[#5B6275]">{point.month}</span>
              <span className="text-[11px] font-semibold tabular-nums text-[#C2530F]">
                {point.rate.toFixed(1)}%
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
