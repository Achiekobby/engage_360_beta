import { ArrowDown, ArrowUp } from 'lucide-react';
import { PROFILE_ACTIONS, PROFILE_ANALYTICS } from './profileAnalyticsData';

export default function ProfileActionBreakdown() {
  const { views, actions, fallingActions, topAction } = PROFILE_ANALYTICS;
  const maxCount = Math.max(...PROFILE_ACTIONS.map((action) => action.count));

  return (
    <section className="rounded-sm border border-[#EEF0F4] bg-white p-5 shadow-[0_2px_10px_rgba(11,19,84,0.04)] sm:p-6">
      <h2 className="text-base font-bold text-[#0B1354] sm:text-lg">What visitors do on your profile</h2>
      <p className="mt-1 text-sm text-[#717171]">
        Of {views.toLocaleString()} views, {actions.toLocaleString()} led to an action. Bars show
        each action&apos;s share of those {actions.toLocaleString()}.
      </p>

      <ul className="mt-5 space-y-3">
        {PROFILE_ACTIONS.map((action) => {
          const share = Math.round((action.count / actions) * 100);
          const falling = action.growth < 0;
          const Arrow = falling ? ArrowDown : ArrowUp;

          return (
            <li
              key={action.id}
              className="grid grid-cols-[6.5rem_1fr_auto] items-center gap-3 text-sm sm:grid-cols-[8rem_1fr_11rem]"
            >
              <span className="truncate text-[#0B1354]">{action.label}</span>
              <div
                className="h-2.5 overflow-hidden rounded-full bg-[#F7F5FD]"
                role="img"
                aria-label={`${action.label}: ${action.count.toLocaleString()} actions, ${share}% of the total`}
              >
                <div
                  className={`h-full rounded-full transition-[width] duration-700 ease-out motion-reduce:transition-none ${
                    action.id === topAction.id ? 'bg-[#EA6A1E]' : 'bg-[#4B0FD0]'
                  }`}
                  style={{ width: `${(action.count / maxCount) * 100}%` }}
                />
              </div>
              <span className="flex items-center justify-end gap-1.5 tabular-nums text-[#717171]">
                <strong className="font-bold text-[#0B1354]">{action.count.toLocaleString()}</strong>
                <span>· {share}%</span>
                <span
                  className={`inline-flex w-14 items-center justify-end gap-0.5 text-xs font-semibold ${
                    falling ? 'text-[#B91C1C]' : 'text-[#15803D]'
                  }`}
                >
                  <Arrow className="h-3 w-3" strokeWidth={2.75} aria-hidden="true" />
                  <span className="sr-only">{falling ? 'down' : 'up'}</span>
                  {Math.abs(action.growth).toFixed(1)}%
                </span>
              </span>
            </li>
          );
        })}
      </ul>

      {fallingActions.length > 0 ? (
        <p className="mt-5 rounded-sm border border-[#F9D9C3] bg-[#FFF1E8] px-4 py-3 text-sm text-[#0B1354]">
          <strong className="font-bold text-[#C2530F]">Watch:</strong>{' '}
          {fallingActions.length === 1
            ? `${fallingActions[0].label.toLowerCase()} are the only action that fell.`
            : `${fallingActions.map((action) => action.label.toLowerCase()).join(' and ')} fell.`}{' '}
          Check your phone number and opening hours are correct.
        </p>
      ) : null}
    </section>
  );
}
