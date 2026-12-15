import { useEffect, useId, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { clsx } from 'clsx';
import { CalendarDays } from 'lucide-react';
import { REPORT_RANGE_OPTIONS } from './reportsAnalyticsData';

export function Figure({ children }) {
  return <strong className="font-bold text-white">{children}</strong>;
}

const CUSTOM_ID = 'custom';
const MS_PER_DAY = 86_400_000;

const toInputDate = (date) => {
  const offsetMs = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 10);
};

const formatDate = (isoDate, withYear) =>
  new Date(`${isoDate}T00:00:00`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    ...(withYear ? { year: 'numeric' } : {}),
  });

const formatRange = ({ from, to }) =>
  `${formatDate(from, from.slice(0, 4) !== to.slice(0, 4))} – ${formatDate(to, true)}`;

function validateRange(from, to, today) {
  if (!from || !to) return 'Choose both a start and an end date.';
  if (from > to) return 'The start date must be on or before the end date.';
  if (to > today) return 'The end date cannot be in the future.';
  return '';
}

function CustomRangePopover({ initial, today, onApply, onClose }) {
  const [from, setFrom] = useState(initial?.from || toInputDate(new Date(Date.now() - 30 * MS_PER_DAY)));
  const [to, setTo] = useState(initial?.to || today);
  const panelRef = useRef(null);
  const titleId = useId();
  const error = validateRange(from, to, today);
  const dayCount = error ? 0 : Math.round((new Date(to) - new Date(from)) / MS_PER_DAY) + 1;

  useEffect(() => {
    panelRef.current?.querySelector('input')?.focus();

    const handleKey = (event) => event.key === 'Escape' && onClose();
    const handlePointer = (event) => {
      // The trigger button toggles the popover itself, so ignore clicks inside the wrapper.
      if (!panelRef.current?.parentElement?.contains(event.target)) onClose();
    };
    document.addEventListener('keydown', handleKey);
    document.addEventListener('pointerdown', handlePointer);
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.removeEventListener('pointerdown', handlePointer);
    };
  }, [onClose]);

  const inputClass =
    'h-10 w-full rounded-sm border border-[#E4E4E7] bg-white px-3 text-sm text-[#0B1354] outline-none transition-all duration-200 focus:border-primary/40 focus:ring-2 focus:ring-primary/10';

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-labelledby={titleId}
      className="absolute right-0 top-full z-30 mt-2 w-[min(20rem,calc(100vw-2rem))] rounded-sm border border-[#EEF0F4] bg-white p-4 shadow-[0_12px_32px_rgba(11,19,84,0.14)]"
    >
      <p id={titleId} className="text-sm font-bold text-[#0B1354]">
        Custom date range
      </p>

      <div className="mt-3 grid grid-cols-2 gap-3">
        <label className="block text-xs font-semibold uppercase tracking-wide text-[#717171]">
          From
          <input
            type="date"
            value={from}
            max={to || today}
            onChange={(event) => setFrom(event.target.value)}
            className={clsx(inputClass, 'mt-1.5 normal-case')}
          />
        </label>
        <label className="block text-xs font-semibold uppercase tracking-wide text-[#717171]">
          To
          <input
            type="date"
            value={to}
            min={from}
            max={today}
            onChange={(event) => setTo(event.target.value)}
            className={clsx(inputClass, 'mt-1.5 normal-case')}
          />
        </label>
      </div>

      <p
        role="status"
        className={clsx('mt-3 min-h-5 text-xs', error ? 'font-medium text-[#B91C1C]' : 'text-[#717171]')}
      >
        {error || `${dayCount} ${dayCount === 1 ? 'day' : 'days'} selected`}
      </p>

      <div className="mt-3 flex justify-end gap-2">
        <button
          type="button"
          onClick={onClose}
          className="h-9 cursor-pointer rounded-sm px-3 text-sm font-semibold text-[#717171] transition-colors hover:text-[#0B1354] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
        >
          Cancel
        </button>
        <button
          type="button"
          disabled={Boolean(error)}
          onClick={() => onApply({ from, to })}
          className="h-9 cursor-pointer rounded-sm bg-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-[#320EB8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:bg-primary"
        >
          Apply
        </button>
      </div>
    </div>
  );
}

/**
 * `rangeOptions` / `defaultRangeId` override the presets (pass `null` to hide the range control); `eyebrowSuffix` extends the banner label
 * (for example the period it covers). `onRangeChange({ id, from?, to? })` fires when the range changes; presets carry only `id`,
 * a custom range also carries inclusive `from` / `to` dates as YYYY-MM-DD.
 */
export default function ReportSummaryHeader({
  title,
  subtitle,
  summary,
  onRangeChange,
  rangeOptions = REPORT_RANGE_OPTIONS,
  defaultRangeId,
  eyebrow = 'The short version',
  eyebrowSuffix,
}) {
  const [range, setRange] = useState(defaultRangeId || rangeOptions?.[0]?.id);
  const [customRange, setCustomRange] = useState(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const today = toInputDate(new Date());

  const selectPreset = (id) => {
    setPickerOpen(false);
    setRange(id);
    onRangeChange?.({ id });
  };

  const applyCustom = (next) => {
    setCustomRange(next);
    setRange(CUSTOM_ID);
    setPickerOpen(false);
    onRangeChange?.({ id: CUSTOM_ID, ...next });
  };

  return (
    <header className="space-y-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-xl font-bold tracking-tight text-[#0B1354] sm:text-2xl">
            {title}
          </h1>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[#717171]">
            {subtitle}
          </p>
        </div>

        {rangeOptions ? (
        <div className="relative self-start">
          <div
            role="radiogroup"
            aria-label="Date range"
            className="flex shrink-0 items-center gap-1 rounded-sm border border-[#EEF0F4] bg-white p-1"
          >
            <CalendarDays
              className="ml-2 mr-1 hidden h-4 w-4 text-[#8B92A5] sm:block"
              strokeWidth={2}
              aria-hidden="true"
            />
            {rangeOptions.map((option) => {
              const active = range === option.id;
              const isCustom = option.id === CUSTOM_ID;
              const label = isCustom && active && customRange ? formatRange(customRange) : option.label;

              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  aria-haspopup={isCustom ? 'dialog' : undefined}
                  aria-expanded={isCustom ? pickerOpen : undefined}
                  onClick={() => (isCustom ? setPickerOpen((open) => !open) : selectPreset(option.id))}
                  className={clsx(
                    'relative cursor-pointer whitespace-nowrap rounded-sm px-3 py-1.5 text-xs font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30',
                    active ? 'text-primary' : 'text-[#5B6275] hover:text-primary',
                  )}
                >
                  {active ? (
                    <motion.span
                      layoutId="report-range-pill"
                      className="absolute inset-0 rounded-sm bg-[#EDE8F8]"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    />
                  ) : null}
                  <span className="relative">{label}</span>
                </button>
              );
            })}
          </div>

          {pickerOpen ? (
            <CustomRangePopover
              initial={customRange}
              today={today}
              onApply={applyCustom}
              onClose={() => setPickerOpen(false)}
            />
          ) : null}
        </div>
        ) : null}
      </div>

      <section
        aria-label="Summary"
        className="relative overflow-hidden rounded-sm bg-primary px-5 py-4 text-white shadow-[0_8px_24px_rgba(58,16,205,0.22)] sm:px-6 sm:py-5"
      >
        <div
          className="pointer-events-none absolute inset-y-0 right-0 w-1/3 bg-[radial-gradient(circle_at_100%_0%,rgba(255,255,255,0.14),transparent_70%)]"
          aria-hidden="true"
        />
        <p className="relative text-[11px] font-semibold uppercase tracking-[0.14em] text-white/65">
          {eyebrow}{eyebrowSuffix ? ` · ${eyebrowSuffix}` : ''}
        </p>
        <p className="relative mt-1.5 max-w-4xl text-base leading-relaxed text-white/85 sm:text-lg">
          {summary}
        </p>
      </section>
    </header>
  );
}
