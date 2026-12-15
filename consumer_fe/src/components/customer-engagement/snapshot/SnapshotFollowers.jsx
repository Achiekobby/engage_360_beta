import { ArrowUp, Mail, MessageCircle, Smartphone, UserMinus, UserPlus, Users } from 'lucide-react';
import { SNAPSHOT } from './snapshotData';

const TONES = {
  purple: { icon: 'bg-[#EDE8F8] text-primary', bar: 'bg-primary' },
  green: { icon: 'bg-[#E8F8EF] text-[#1F9D55]', bar: 'bg-[#1F9D55]' },
  blue: { icon: 'bg-[#E8F4FC] text-[#2E7DAD]', bar: 'bg-[#2E7DAD]' },
  orange: { icon: 'bg-[#FFF4E8] text-[#E67E22]', bar: 'bg-[#E67E22]' },
};

function Delta({ children }) {
  return (
    <span className="inline-flex items-center gap-0.5 rounded-sm bg-[#E8F8EF] px-1.5 py-0.5 text-xs font-semibold text-[#15803D]">
      <ArrowUp className="h-3 w-3" strokeWidth={2.75} aria-hidden="true" />
      <span className="sr-only">up</span>
      {children}
    </span>
  );
}

function Tile({ label, value, icon: Icon, tone, children, progress }) {
  const colors = TONES[tone];

  return (
    <li className="group rounded-sm border border-[#EEF0F4] bg-white p-4 transition-all duration-200 hover:border-[#E0E3EA] hover:shadow-[0_6px_18px_rgba(11,19,84,0.06)]">
      <div className="flex items-center gap-2.5">
        <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-sm ${colors.icon}`}>
          <Icon className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
        </span>
        <p className="text-sm font-medium text-[#5B6275]">{label}</p>
      </div>

      <p className="mt-3 text-[1.75rem] font-bold leading-none tracking-tight tabular-nums text-[#0B1354]">
        {value.toLocaleString()}
      </p>

      {progress != null ? (
        <div
          className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#F1EFF7]"
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`${label}: ${progress}% of followers`}
        >
          <div
            className={`h-full rounded-full ${colors.bar} transition-[width] duration-700 ease-out motion-reduce:transition-none`}
            style={{ width: `${progress}%` }}
          />
        </div>
      ) : null}

      <p className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#717171]">{children}</p>
    </li>
  );
}

export default function SnapshotFollowers() {
  const s = SNAPSHOT;

  return (
    <section className="rounded-sm border border-[#EEF0F4] bg-white p-5 shadow-[0_2px_10px_rgba(11,19,84,0.04)] sm:p-6">
      <h2 className="text-base font-bold text-[#0B1354] sm:text-lg">Your followers</h2>
      <p className="mt-1 text-sm text-[#717171]">
        {s.followers.toLocaleString()} followers. {s.messageablePercent}% have shared a phone number
        or email, so you can message them.
      </p>

      <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Tile label="Total followers" value={s.followers} icon={Users} tone="purple">
          <Delta>{s.netFollowers.toLocaleString()} net</Delta>
          this week
        </Tile>
        <Tile
          label="Can be messaged"
          value={s.messageable}
          icon={MessageCircle}
          tone="blue"
          progress={s.messageablePercent}
        >
          {s.messageablePercent}% of followers
        </Tile>
        <Tile label="New followers" value={s.newFollowers} icon={UserPlus} tone="green">
          <Delta>{s.newFollowersChange}%</Delta>
          vs last week
        </Tile>
        <Tile label="SMS subscribers" value={s.smsSubscribers} icon={Smartphone} tone="purple">
          <Delta>{s.smsChange}%</Delta>
          vs last week
        </Tile>
        <Tile label="Email subscribers" value={s.emailSubscribers} icon={Mail} tone="blue">
          <Delta>{s.emailChange}%</Delta>
          vs last week
        </Tile>
        <Tile label="Unfollows" value={s.unfollows} icon={UserMinus} tone="orange">
          about 1 in {s.unfollowRatio} new follows
        </Tile>
      </ul>
    </section>
  );
}
