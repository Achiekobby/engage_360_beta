import { Check, Circle } from 'lucide-react';
import { getCompletenessChecks } from './profileData';

export default function ProfileCompleteness({ profile, onFix }) {
  const checks = getCompletenessChecks(profile);
  const doneCount = checks.filter((check) => check.done).length;
  const percent = Math.round((doneCount / checks.length) * 100);
  const todo = checks.filter((check) => !check.done);

  return (
    <section className="rounded-sm border border-[#EEF0F4] bg-white p-5 shadow-[0_2px_10px_rgba(11,19,84,0.04)] sm:p-6">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-base font-bold text-[#0B1354]">Profile strength</h2>
        <p className="text-sm font-bold tabular-nums text-primary">{percent}%</p>
      </div>

      <div
        className="mt-3 h-2 overflow-hidden rounded-full bg-[#F1EFF7]"
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Profile completeness"
      >
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-700 ease-out motion-reduce:transition-none"
          style={{ width: `${percent}%` }}
        />
      </div>

      {todo.length === 0 ? (
        <p className="mt-3 flex items-center gap-2 text-sm font-medium text-[#15803D]">
          <Check className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
          Your profile is complete.
        </p>
      ) : (
        <>
          <p className="mt-3 text-sm text-[#717171]">
            A complete profile builds trust with the customers you message.
          </p>
          <ul className="mt-2 divide-y divide-[#F0F2F7]">
            {todo.map((check) => (
              <li key={check.id}>
                <button
                  type="button"
                  onClick={() => onFix(check.section)}
                  className="flex w-full cursor-pointer items-center gap-2.5 py-2.5 text-left text-sm text-[#0B1354] transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                >
                  <Circle className="h-4 w-4 shrink-0 text-[#C9CCD8]" strokeWidth={2} aria-hidden="true" />
                  {check.label}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
