import { Check } from 'lucide-react';
import { clsx } from 'clsx';

const STEPS = [
  { id: 1, label: 'Columns' },
  { id: 2, label: 'Template' },
  { id: 3, label: 'Upload' },
  { id: 4, label: 'Review' },
];

export default function ImportStepNav({ step, maxReachable, completed = [], onStep }) {
  return (
    <nav aria-label="Upload steps">
      <p className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#717171]">
        Step {step} of {STEPS.length}
      </p>
      <ol className="grid grid-cols-4 gap-1.5 sm:gap-3">
        {STEPS.map((item) => {
          const current = item.id === step;
          const reachable = item.id <= maxReachable;
          const done = completed.includes(item.id) && !current;
          return (
            <li key={item.id} className="min-w-0">
              <button
                type="button"
                aria-current={current ? 'step' : undefined}
                disabled={!reachable || current}
                onClick={() => onStep(item.id)}
                className={clsx(
                  'flex w-full min-w-0 flex-col items-center gap-1.5 rounded-sm px-1 py-1.5 text-center transition-colors sm:flex-row sm:items-center sm:gap-2 sm:px-2 sm:text-left',
                  reachable && !current && 'cursor-pointer hover:bg-[#F7F8FF]',
                  (!reachable || current) && 'cursor-default',
                )}
              >
                <span
                  className={clsx(
                    'flex h-8 w-8 shrink-0 items-center justify-center rounded-sm text-xs font-bold',
                    current && 'bg-primary text-white shadow-[0_4px_14px_rgba(58,16,205,0.28)]',
                    done && 'bg-[#E6F7F4] text-[#0F766E]',
                    !current && !done && reachable && 'bg-white text-[#0B1354] ring-1 ring-[#E4E4E7]',
                    !current && !done && !reachable && 'bg-[#F4F5F7] text-[#A1A1AA]',
                  )}
                >
                  {done ? <Check className="h-4 w-4" strokeWidth={2.5} /> : item.id}
                </span>
                <span
                  className={clsx(
                    'min-w-0 break-words text-[11px] font-semibold leading-tight sm:text-sm',
                    current ? 'text-primary' : done ? 'text-[#0F766E]' : 'text-[#717171]',
                  )}
                >
                  {item.label}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
