import { CUSTOMER_JOURNEY, CUSTOMER_SUMMARY } from './reportsAnalyticsData';

export default function CustomerJourney() {
  const total = CUSTOMER_SUMMARY.total;

  return (
    <section className="rounded-sm border border-[#EEF0F4] bg-white p-5 shadow-[0_2px_10px_rgba(11,19,84,0.04)] sm:p-6">
      <h2 className="text-base font-bold text-[#0B1354] sm:text-lg">
        Where your customers are heading
      </h2>
      <p className="mt-1 text-sm text-[#717171]">
        Customers usually move left to right: healthy, at-risk, inactive, churned. Act early.
      </p>

      <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {CUSTOMER_JOURNEY.map((stage) => (
          <li
            key={stage.id}
            className="overflow-hidden rounded-sm border border-[#EEF0F4] bg-[#FAFAFD]"
          >
            <span className="block h-1" style={{ backgroundColor: stage.color }} aria-hidden="true" />
            <div className="px-4 py-3.5">
              <p className="text-sm text-[#5B6275]">{stage.label}</p>
              <p className="mt-1 text-2xl font-bold leading-none tabular-nums text-[#0B1354]">
                {stage.count.toLocaleString()}
              </p>
              <p className="mt-2 text-xs text-[#717171]">
                {((stage.count / total) * 100).toFixed(1)}% · {stage.note}
              </p>
              <p className="mt-2.5 text-xs font-semibold text-[#0B1354]">{stage.action}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
