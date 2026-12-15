import { FOLLOWER_WEEKS, PROFILE_ANALYTICS } from './profileAnalyticsData';

const PLOT_HEIGHT_REM = 11;
const GRID_STEP = 350;
const GRID_LINES = [0, 1, 2].map((index) => index * GRID_STEP);
const AXIS_MAX = GRID_STEP * 2;

export default function FollowerChangeChart() {
  const { gained, lost, gainedPerLost } = PROFILE_ANALYTICS;
  const height = (value) => `${Math.min(value / AXIS_MAX, 1) * 100}%`;

  return (
    <section className="rounded-sm border border-[#EEF0F4] bg-white p-5 shadow-[0_2px_10px_rgba(11,19,84,0.04)] sm:p-6">
      <h2 className="text-base font-bold text-[#0B1354] sm:text-lg">Followers gained and lost</h2>
      <p className="mt-1 text-sm text-[#717171]">
        You gained about {gainedPerLost} followers for every 1 you lost over the last 30 days.
      </p>

      <div className="mt-6 flex gap-3">
        <div
          className="relative w-8 shrink-0 text-right text-[11px] tabular-nums text-[#717171]"
          style={{ height: `${PLOT_HEIGHT_REM}rem` }}
          aria-hidden="true"
        >
          {GRID_LINES.map((value) => (
            <span
              key={value}
              className="absolute right-0 -translate-y-1/2"
              style={{ bottom: `${(value / AXIS_MAX) * 100}%` }}
            >
              {value}
            </span>
          ))}
        </div>

        <div className="min-w-0 flex-1">
          <div className="relative" style={{ height: `${PLOT_HEIGHT_REM}rem` }}>
            {GRID_LINES.map((value) => (
              <span
                key={value}
                className="absolute inset-x-0 border-t border-[#EEF0F4]"
                style={{ bottom: `${(value / AXIS_MAX) * 100}%` }}
                aria-hidden="true"
              />
            ))}
            <ul className="relative flex h-full items-end justify-around">
              {FOLLOWER_WEEKS.map((week) => (
                <li
                  key={week.label}
                  className="flex h-full items-end gap-1.5"
                  role="img"
                  aria-label={`${week.label}: ${week.gained} gained, ${week.lost} lost`}
                >
                  <span
                    className="w-6 rounded-t-sm bg-[#16A34A] transition-[height] duration-700 ease-out motion-reduce:transition-none sm:w-8"
                    style={{ height: height(week.gained) }}
                  />
                  <span
                    className="w-6 rounded-t-sm bg-[#EA6A1E] transition-[height] duration-700 ease-out motion-reduce:transition-none sm:w-8"
                    style={{ height: height(week.lost) }}
                  />
                </li>
              ))}
            </ul>
          </div>

          <ul className="mt-2 flex justify-around">
            {FOLLOWER_WEEKS.map((week) => (
              <li key={week.label} className="text-center text-xs text-[#5B6275]">
                <span className="block whitespace-nowrap">{week.label}</span>
                <span className="block font-semibold tabular-nums text-[#15803D]">
                  Net +{(week.gained - week.lost).toLocaleString()}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#5B6275]">
        <li className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#16A34A]" aria-hidden="true" />
          New followers ({gained.toLocaleString()})
        </li>
        <li className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#EA6A1E]" aria-hidden="true" />
          Unfollows ({lost.toLocaleString()})
        </li>
      </ul>
    </section>
  );
}
