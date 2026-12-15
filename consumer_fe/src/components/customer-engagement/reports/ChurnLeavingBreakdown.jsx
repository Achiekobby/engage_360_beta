import { CHURN_SUMMARY } from './reportsAnalyticsData';

export default function ChurnLeavingBreakdown() {
  const { groups, atRiskMultiple, wonBack, wonBackPercent, inactive } = CHURN_SUMMARY;
  const maxRate = Math.max(...groups.map((group) => group.rate));

  return (
    <section className="flex flex-col rounded-sm border border-[#EEF0F4] bg-white p-5 shadow-[0_2px_10px_rgba(11,19,84,0.04)] sm:p-6">
      <h2 className="text-base font-bold text-[#0B1354] sm:text-lg">Who is leaving</h2>
      <p className="mt-1 text-sm text-[#717171]">Share of each group lost this month.</p>

      <ul className="mt-5 space-y-3">
        {groups.map((group) => {
          const atRisk = group.id === 'at-risk';

          return (
            <li
              key={group.id}
              className="grid grid-cols-[3.5rem_1fr_auto] items-center gap-3 text-sm sm:grid-cols-[4.5rem_1fr_11rem]"
            >
              <span className="text-[#0B1354]">{group.label}</span>
              <div
                className="h-2.5 overflow-hidden rounded-full bg-[#F7F5FD]"
                role="img"
                aria-label={`${group.label}: ${group.rate.toFixed(1)}% lost, ${group.lost.toLocaleString()} of ${group.count.toLocaleString()}`}
              >
                <div
                  className={`h-full rounded-full transition-[width] duration-700 ease-out motion-reduce:transition-none ${
                    atRisk ? 'bg-[#EA6A1E]' : 'bg-[#4B0FD0]'
                  }`}
                  style={{ width: `${(group.rate / maxRate) * 100}%` }}
                />
              </div>
              <span className="text-right text-xs tabular-nums text-[#717171]">
                <strong className="text-sm font-bold text-[#0B1354]">{group.rate.toFixed(1)}%</strong>
                {' · '}
                {group.lost.toLocaleString()} of {group.count.toLocaleString()}
              </span>
            </li>
          );
        })}
      </ul>

      <p className="mt-5 rounded-sm border border-[#F9D9C3] bg-[#FFF1E8] px-4 py-2.5 text-sm text-[#0B1354]">
        At-risk customers are <strong className="font-bold">{atRiskMultiple}x more likely</strong>{' '}
        to leave than loyal ones.
      </p>

      <div className="mt-auto flex items-center gap-4 rounded-sm bg-[#F7F5FD] px-4 py-3.5 [margin-top:1.25rem]">
        <p className="text-3xl font-bold tabular-nums text-[#0B1354]">{wonBack.toLocaleString()}</p>
        <p className="text-sm text-[#5B6275]">
          <strong className="font-bold text-[#0B1354]">customers won back this month.</strong> That
          is {wonBackPercent.toFixed(1)}% of your {inactive.toLocaleString()} inactive customers.
        </p>
      </div>
    </section>
  );
}
