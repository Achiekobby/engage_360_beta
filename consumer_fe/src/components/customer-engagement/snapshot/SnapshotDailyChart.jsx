import { NEW_CUSTOMERS_BY_DAY, SNAPSHOT } from './snapshotData';

// Minimum plot height; the plot grows beyond this to fill the card when its neighbour is taller.
const MIN_PLOT_HEIGHT_REM = 11;

export default function SnapshotDailyChart() {
  const max = Math.max(...NEW_CUSTOMERS_BY_DAY.map((point) => point.count));
  const [first, second] = SNAPSHOT.busiestDays;

  return (
    <section className="flex flex-col rounded-sm border border-[#EEF0F4] bg-white p-5 shadow-[0_2px_10px_rgba(11,19,84,0.04)] sm:p-6">
      <h2 className="text-base font-bold text-[#0B1354] sm:text-lg">New customers each day</h2>
      <p className="mt-1 text-sm text-[#717171]">
        {SNAPSHOT.newThisWeek.toLocaleString()} joined this week, up {SNAPSHOT.newChange}%. {first} and{' '}
        {second} were busiest.
      </p>

      <ul className="mt-6 grid flex-1 grid-cols-7 gap-2 sm:gap-3">
        {NEW_CUSTOMERS_BY_DAY.map((point) => (
          <li key={point.day} className="flex flex-col items-center">
            <span className="text-xs font-bold tabular-nums text-[#0B1354]">{point.count}</span>
            <div
              className="mt-1.5 flex w-full max-w-[2.75rem] flex-1 items-end border-b border-[#EEF0F4]"
              style={{ minHeight: `${MIN_PLOT_HEIGHT_REM}rem` }}
              role="img"
              aria-label={`${point.day}: ${point.count} new customers${point.day === SNAPSHOT.peakDay ? ', busiest day' : ''}`}
            >
              <div
                className={`w-full rounded-t-sm transition-[height] duration-700 ease-out motion-reduce:transition-none ${
                  point.day === SNAPSHOT.peakDay ? 'bg-[#EA6A1E]' : 'bg-[#4B0FD0]'
                }`}
                style={{ height: `${(point.count / max) * 100}%` }}
              />
            </div>
            <span className="mt-2 text-xs text-[#5B6275]">{point.day}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
