import { CHANNEL_REACH, CONTACTABILITY_SUMMARY } from './reportsAnalyticsData';

export default function ReachByChannel() {
  const { total, fullName, fullNamePercent } = CONTACTABILITY_SUMMARY;

  return (
    <section className="rounded-sm border border-[#EEF0F4] bg-white p-5 shadow-[0_2px_10px_rgba(11,19,84,0.04)] sm:p-6">
      <h2 className="text-base font-bold text-[#0B1354] sm:text-lg">Reach by channel</h2>
      <p className="mt-1 text-sm text-[#717171]">How many customers each channel can reach.</p>

      <ul className="mt-5 space-y-3.5">
        {CHANNEL_REACH.map((channel) => {
          const percent = (channel.count / total) * 100;

          return (
            <li
              key={channel.id}
              className="grid grid-cols-[3.5rem_1fr_auto] items-center gap-3 sm:grid-cols-[6rem_1fr_9rem]"
            >
              <span className="text-sm text-[#0B1354]">{channel.label}</span>
              <div
                className="h-2.5 overflow-hidden rounded-full bg-[#F7F5FD]"
                role="img"
                aria-label={`${channel.label}: ${channel.count.toLocaleString()} customers, ${percent.toFixed(1)}%`}
              >
                <div
                  className="h-full rounded-full bg-[#4B0FD0] transition-[width] duration-700 ease-out motion-reduce:transition-none"
                  style={{ width: `${percent}%` }}
                />
              </div>
              <span className="text-right text-sm tabular-nums text-[#717171]">
                <strong className="font-bold text-[#0B1354]">{channel.count.toLocaleString()}</strong>{' '}
                · {percent.toFixed(1)}%
              </span>
            </li>
          );
        })}
      </ul>

      <div className="mt-5 flex items-center gap-4 rounded-sm bg-[#F7F5FD] px-4 py-3.5">
        <p className="text-3xl font-bold tabular-nums text-[#0B1354]">{fullNamePercent}%</p>
        <p className="text-sm text-[#0B1354]">
          <strong className="font-bold">have a full name,</strong> so you can greet{' '}
          {fullName.toLocaleString()} customers personally.
        </p>
      </div>
    </section>
  );
}
