import { ArrowUp } from 'lucide-react';
import { PROFILE_ANALYTICS } from './profileAnalyticsData';

function Tile({ label, value, children }) {
  return (
    <li className="rounded-sm bg-[#F7F5FD] px-4 py-3.5">
      <p className="text-sm text-[#5B6275]">{label}</p>
      <p className="mt-1 text-2xl font-bold leading-none tabular-nums text-[#0B1354]">{value.toLocaleString()}</p>
      <p className="mt-2 flex items-center gap-1 text-xs text-[#717171]">{children}</p>
    </li>
  );
}

function Up({ value, tone = 'good' }) {
  return (
    <span
      className={`inline-flex items-center gap-0.5 font-semibold ${
        tone === 'good' ? 'text-[#15803D]' : 'text-[#B91C1C]'
      }`}
    >
      <ArrowUp className="h-3 w-3" strokeWidth={2.75} aria-hidden="true" />
      <span className="sr-only">up</span>
      {value}%
    </span>
  );
}

export default function SubscribersCard() {
  const a = PROFILE_ANALYTICS;

  return (
    <section className="rounded-sm border border-[#EEF0F4] bg-white p-5 shadow-[0_2px_10px_rgba(11,19,84,0.04)] sm:p-6">
      <h2 className="text-base font-bold text-[#0B1354] sm:text-lg">Your subscribers</h2>
      <p className="mt-1 text-sm text-[#717171]">Followers who agreed to receive your messages.</p>

      <ul className="mt-4 space-y-3">
        <Tile label="SMS subscribers" value={a.smsSubscribers}>
          <Up value={a.smsChange} /> vs previous period
        </Tile>
        <Tile label="Email subscribers" value={a.emailSubscribers}>
          <Up value={a.emailChange} /> vs previous period
        </Tile>
        <Tile label="Unfollows" value={a.lost}>
          <Up value={a.unfollowsChange} tone="bad" /> more than before · about 1 in{' '}
          {Math.round(100 / a.unfollowShare)} new follows
        </Tile>
      </ul>
    </section>
  );
}
