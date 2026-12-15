import { FOLLOWER_REACH, PROFILE_ANALYTICS } from './profileAnalyticsData';

export default function FollowerReachCard() {
  const { followers, noConsent } = PROFILE_ANALYTICS;

  return (
    <section className="flex flex-col rounded-sm border border-[#EEF0F4] bg-white p-5 shadow-[0_2px_10px_rgba(11,19,84,0.04)] sm:p-6">
      <h2 className="text-base font-bold text-[#0B1354] sm:text-lg">Can you message your followers?</h2>
      <p className="mt-1 text-sm text-[#717171]">
        Followers only count for campaigns if you have their consent.
      </p>

      <div
        className="mt-5 flex h-2.5 w-full overflow-hidden rounded-full"
        role="img"
        aria-label={FOLLOWER_REACH.map(
          (segment) => `${segment.label} ${Math.round((segment.count / followers) * 100)}%`,
        ).join(', ')}
      >
        {FOLLOWER_REACH.map((segment) => (
          <span
            key={segment.id}
            className="h-full"
            style={{ flexGrow: segment.count, backgroundColor: segment.color }}
            title={`${segment.label}: ${segment.count.toLocaleString()}`}
          />
        ))}
      </div>

      <ul className="mt-4 divide-y divide-[#F0F2F7]">
        {FOLLOWER_REACH.map((segment) => (
          <li key={segment.id} className="flex items-center gap-3 py-2.5 text-sm">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: segment.color }}
              aria-hidden="true"
            />
            <span className="flex-1 text-[#0B1354]">{segment.label}</span>
            <span className="font-bold tabular-nums text-[#0B1354]">{segment.count.toLocaleString()}</span>
          </li>
        ))}
      </ul>

      <p className="mt-auto rounded-sm bg-[#F7F5FD] px-4 py-3 text-sm text-[#5B6275] [margin-top:1rem]">
        <strong className="font-bold text-[#0B1354]">{noConsent.toLocaleString()} followers</strong>{' '}
        cannot be messaged yet. Ask them to give you consent.
      </p>
    </section>
  );
}
