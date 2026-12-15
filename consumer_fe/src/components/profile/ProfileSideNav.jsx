import { NavLink } from 'react-router-dom';
import { Building2, LineChart } from 'lucide-react';
import { clsx } from 'clsx';

const ITEMS = [
  { to: '/profile', label: 'Business Profile', icon: Building2, end: true },
  { to: '/profile/analytics', label: 'Profile Analytics', icon: LineChart },
];

export default function ProfileSideNav() {
  return (
    <nav aria-label="Profile sections" className="lg:sticky lg:top-24 lg:self-start">
      <p className="mb-2 hidden px-3 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#8B92A5] lg:block">
        Manage
      </p>
      <ul className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
        {ITEMS.map(({ to, label, icon: Icon, end }) => (
          <li key={to} className="shrink-0">
            <NavLink
              to={to}
              end={end}
              className={({ isActive }) =>
                clsx(
                  'flex w-full items-center gap-2.5 whitespace-nowrap rounded-sm px-3 py-2.5 text-sm transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30',
                  isActive
                    ? 'bg-primary font-semibold text-white shadow-[0_4px_12px_rgba(58,16,205,0.24)]'
                    : 'text-[#5B6275] hover:bg-[#F7F5FD] hover:text-primary',
                )
              }
            >
              <Icon className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
