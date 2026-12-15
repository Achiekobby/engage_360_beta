import { DATA_QUALITY_SUMMARY, PROFILE_FIELD_COMPLETENESS } from './reportsAnalyticsData';

// Fields under this completion rate are flagged orange (and called out in the subtitle).
const WEAK_FIELD_THRESHOLD = 50;

export default function FieldCompleteness() {
  const { completeProfiles, incompleteProfiles, completeProfilesPercent } = DATA_QUALITY_SUMMARY;
  const fields = [...PROFILE_FIELD_COMPLETENESS].sort((a, b) => a.percent - b.percent);

  return (
    <section className="rounded-sm border border-[#EEF0F4] bg-white p-5 shadow-[0_2px_10px_rgba(11,19,84,0.04)] sm:p-6">
      <h2 className="text-base font-bold text-[#0B1354] sm:text-lg">How complete is each field?</h2>
      <p className="mt-1 text-sm text-[#717171]">
        Weakest first. Orange means under {WEAK_FIELD_THRESHOLD}% complete.
      </p>

      <div
        className="mt-5 h-2.5 overflow-hidden rounded-full bg-[#E4E4EA]"
        role="img"
        aria-label={`${completeProfiles.toLocaleString()} complete profiles, ${completeProfilesPercent}%`}
      >
        <div
          className="h-full rounded-full bg-[#4B0FD0] transition-[width] duration-700 ease-out motion-reduce:transition-none"
          style={{ width: `${completeProfilesPercent}%` }}
        />
      </div>
      <p className="mt-2 flex justify-between gap-3 text-sm text-[#5B6275]">
        <span>
          <strong className="font-bold text-[#0B1354]">{completeProfiles.toLocaleString()}</strong>{' '}
          complete profiles ({completeProfilesPercent}%)
        </span>
        <span>
          <strong className="font-bold text-[#0B1354]">{incompleteProfiles.toLocaleString()}</strong>{' '}
          incomplete
        </span>
      </p>

      <ul className="mt-5 space-y-2.5">
        {fields.map((field) => {
          const weak = field.percent < WEAK_FIELD_THRESHOLD;

          return (
            <li
              key={field.id}
              className="grid grid-cols-[7.5rem_1fr_2.75rem] items-center gap-3 text-sm sm:grid-cols-[9.5rem_1fr_3rem]"
            >
              <span className="truncate text-[#0B1354]" title={field.label}>
                {field.label}
              </span>
              <div
                className="h-2 overflow-hidden rounded-full bg-[#F1EFF7]"
                role="img"
                aria-label={`${field.label}: ${field.percent}% complete${weak ? ', needs attention' : ''}`}
              >
                <div
                  className={`h-full rounded-full transition-[width] duration-700 ease-out motion-reduce:transition-none ${
                    weak ? 'bg-[#EA6A1E]' : 'bg-[#4B0FD0]'
                  }`}
                  style={{ width: `${field.percent}%` }}
                />
              </div>
              <span className="text-right font-semibold tabular-nums text-[#0B1354]">
                {field.percent}%
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
