import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { clsx } from 'clsx';
import {
  PhoneCall,
  ShieldCheck,
  PieChart,
  TrendingDown,
  Users,
} from 'lucide-react';
import { REPORT_TABS } from './reportsAnalyticsData';

const TAB_ICONS = {
  customer: Users,
  contactability: PhoneCall,
  'data-quality': ShieldCheck,
  distribution: PieChart,
  'churn-retention': TrendingDown,
};

export default function ReportTabsNav({ activeTab, onTabChange }) {
  const listRef = useRef(null);

  // Keep the selected tab visible when the list overflows on small screens.
  useEffect(() => {
    listRef.current
      ?.querySelector('[aria-selected="true"]')
      ?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  }, [activeTab]);

  const handleKeyDown = (event) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;

    event.preventDefault();
    const index = REPORT_TABS.findIndex((tab) => tab.id === activeTab);
    const next = REPORT_TABS[(index + step + REPORT_TABS.length) % REPORT_TABS.length];
    onTabChange(next.id);
    listRef.current?.querySelector(`[data-tab-id="${next.id}"]`)?.focus();
  };

  return (
    <nav aria-label="Report sections" className="mx-auto w-full max-w-8xl px-4 pt-6 sm:px-6 lg:px-8">
      <div
        ref={listRef}
        role="tablist"
        onKeyDown={handleKeyDown}
        className="flex w-full gap-1 overflow-x-auto rounded-sm border border-[#EEF0F4] bg-white p-1 shadow-[0_2px_10px_rgba(11,19,84,0.04)] [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {REPORT_TABS.map((tab) => {
          const active = activeTab === tab.id;
          const Icon = TAB_ICONS[tab.id];

          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              data-tab-id={tab.id}
              aria-selected={active}
              tabIndex={active ? 0 : -1}
              onClick={() => onTabChange(tab.id)}
              className={clsx(
                'relative flex shrink-0 grow cursor-pointer items-center justify-center whitespace-nowrap rounded-sm px-3.5 py-2 text-sm font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 sm:px-4',
                active ? 'text-white' : 'text-[#5B6275] hover:bg-[#F7F8FF] hover:text-primary',
              )}
            >
              {active ? (
                <motion.span
                  layoutId="report-tab-pill"
                  className="absolute inset-0 rounded-sm bg-primary shadow-[0_4px_12px_rgba(58,16,205,0.28)]"
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                />
              ) : null}
              <span className="relative inline-flex items-center gap-2">
                {Icon ? <Icon className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" /> : null}
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
