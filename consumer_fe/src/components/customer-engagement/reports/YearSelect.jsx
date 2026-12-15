import { ChevronDown } from 'lucide-react';

export default function YearSelect({ value, years, onChange }) {
  return (
    <label className="relative shrink-0">
      <span className="sr-only">Year</span>
      <select
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="h-9 cursor-pointer appearance-none rounded-sm border border-[#E4E4E7] bg-white pl-3 pr-8 text-sm font-semibold text-[#0B1354] outline-none transition-all duration-200 hover:border-[#D4D4D8] focus:border-primary/40 focus:ring-2 focus:ring-primary/10"
      >
        {years.map((year) => (
          <option key={year} value={year}>
            {year}
          </option>
        ))}
      </select>
      <ChevronDown
        className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8B92A5]"
        strokeWidth={2}
        aria-hidden="true"
      />
    </label>
  );
}
