import { Pencil } from 'lucide-react';

/** A titled profile section with an Edit button. */
export default function ProfileCard({ title, onEdit, editLabel = 'Edit', children, className = '' }) {
  return (
    <section
      className={`rounded-sm border border-[#EEF0F4] bg-white p-5 shadow-[0_2px_10px_rgba(11,19,84,0.04)] sm:p-6 ${className}`}
    >
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-base font-bold text-[#0B1354]">{title}</h2>
        {onEdit ? (
          <button
            type="button"
            onClick={onEdit}
            aria-label={`${editLabel} ${title.toLowerCase()}`}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-sm border border-[#E4E4E7] bg-white px-3 text-sm font-semibold text-primary transition-colors duration-200 hover:border-primary/30 hover:bg-[#F7F8FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
          >
            <Pencil className="h-3.5 w-3.5" strokeWidth={2.25} aria-hidden="true" />
            {editLabel}
          </button>
        ) : null}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function InfoField({ label, value, onAdd, addLabel }) {
  return (
    <div className="min-w-0">
      <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#8B92A5]">{label}</dt>
      <dd className="mt-1 break-words text-sm text-[#0B1354]">
        {value ? (
          value
        ) : (
          <button
            type="button"
            onClick={onAdd}
            className="cursor-pointer text-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
          >
            {addLabel || 'Add'}
          </button>
        )}
      </dd>
    </div>
  );
}
