import { CONTACTABILITY_SUMMARY, REACHABILITY_FUNNEL } from './reportsAnalyticsData';

export default function ReachabilityFunnel() {
  const { total, lost, lostPercent } = CONTACTABILITY_SUMMARY;

  return (
    <section className="rounded-sm border border-[#EEF0F4] bg-white p-5 shadow-[0_2px_10px_rgba(11,19,84,0.04)] sm:p-6">
      <h2 className="text-base font-bold text-[#0B1354] sm:text-lg">
        From customer to reachable audience
      </h2>
      <p className="mt-1 text-sm text-[#717171]">
        Each step shows how many customers drop out before you can message them.
      </p>

      <ul className="mt-5 space-y-3">
        {REACHABILITY_FUNNEL.map((step) => {
          const percent = Math.round((step.count / total) * 100);

          return (
            <li
              key={step.id}
              className="grid grid-cols-[minmax(0,7.5rem)_1fr_auto] items-center gap-3 sm:grid-cols-[9rem_1fr_7rem]"
            >
              <span className="text-sm text-[#0B1354]">{step.label}</span>
              <div
                className="h-8 overflow-hidden rounded-sm bg-[#F7F5FD]"
                role="img"
                aria-label={`${step.label}: ${step.count.toLocaleString()} customers, ${percent}%`}
              >
                <div
                  className="h-full rounded-sm transition-[width] duration-700 ease-out motion-reduce:transition-none"
                  style={{ width: `${(step.count / total) * 100}%`, backgroundColor: step.color }}
                />
              </div>
              <span className="text-right text-sm tabular-nums text-[#717171]">
                <strong className="font-bold text-[#0B1354]">{step.count.toLocaleString()}</strong>{' '}
                {percent}%
              </span>
            </li>
          );
        })}
      </ul>

      <p className="mt-5 rounded-sm border border-[#F9D9C3] bg-[#FFF1E8] px-4 py-3 text-sm text-[#0B1354]">
        <strong className="font-bold text-[#C2530F]">
          {lost.toLocaleString()} customers ({lostPercent}%)
        </strong>{' '}
        are lost along the way. See why on the right.
      </p>
    </section>
  );
}
