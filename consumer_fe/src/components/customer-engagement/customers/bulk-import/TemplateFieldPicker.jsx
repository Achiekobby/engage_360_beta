import { Check, Loader2 } from 'lucide-react';
import { clsx } from 'clsx';
import { normalizeHeaderName } from '../../../../utils/contact-import/constants';

function FieldSection({ title, description, children }) {
  return (
    <section className="overflow-hidden rounded-sm border border-[#E4E4E7]">
      <header className="border-b border-[#E4E4E7] border-l-4 border-l-[#0B1354] bg-[#F4F5F7] px-3.5 py-3">
        <h4 className="text-sm font-bold text-[#0B1354]">{title}</h4>
        {description ? (
          <p className="mt-1 text-sm leading-relaxed text-[#52525B]">{description}</p>
        ) : null}
      </header>
      <div className="bg-white p-3">{children}</div>
    </section>
  );
}

function ChoiceTile({ field, checked, blockedBy, locked, onToggle }) {
  return (
    <button
      type="button"
      aria-pressed={checked}
      disabled={Boolean(blockedBy) || locked}
      onClick={() => onToggle(field)}
      className={clsx(
        'flex w-full flex-col items-start rounded-sm border px-3 py-2.5 text-left transition-colors',
        locked
          ? 'cursor-not-allowed border-[#0F766E]/30 bg-[#E6F7F4]'
          : checked
            ? 'border-primary/35 bg-[#F7F8FF]'
            : 'border-[#EEF0F4] bg-white hover:border-[#D4D4D8]',
        blockedBy && 'cursor-not-allowed bg-[#FAFBFC] opacity-70 hover:border-[#EEF0F4]',
      )}
    >
      <span className="flex w-full items-center justify-between gap-3">
        <span className="min-w-0 break-words text-sm font-medium text-[#0B1354]">{field.label}</span>
        <span
          className={clsx(
            'flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border',
            locked
              ? 'border-[#0F766E] bg-[#0F766E] text-white'
              : checked
                ? 'border-primary bg-primary text-white'
                : 'border-[#D4D4D8] bg-white',
          )}
          aria-hidden="true"
        >
          {checked || locked ? <Check className="h-3 w-3" strokeWidth={3} /> : null}
        </span>
      </span>
      <span className="mt-0.5 break-all font-mono text-[11px] text-[#717171]">{field.key}</span>
      {locked ? (
        <span className="mt-2 rounded-sm bg-[#0F766E]/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#0F766E]">
          Already in use
        </span>
      ) : null}
      {blockedBy ? (
        <span className="mt-1.5 text-xs leading-relaxed text-[#717171]">
          Remove {blockedBy} to include this column.
        </span>
      ) : null}
      {field.sensitive && checked ? (
        <span className="mt-1.5 text-xs leading-relaxed text-[#717171]">
          Include religion only when you have a lawful reason to store it.
        </span>
      ) : null}
    </button>
  );
}

export default function TemplateFieldPicker({
  standard,
  recommended,
  custom,
  selectedKeys,
  lockedKeys = [],
  onToggle,
  addedCustom,
  customDraft,
  onCustomDraft,
  onAddCustom,
  addingCustom = false,
  customError,
  isLoading,
  loadError,
  onRetry,
}) {
  const headingPreview = normalizeHeaderName(customDraft);
  const locked = new Set(lockedKeys);
  const labels = new Map(
    [...standard, ...recommended, ...custom, ...addedCustom].map((field) => [field.key, field.label]),
  );

  return (
    <div className="space-y-5">
      <section className="overflow-hidden rounded-sm border border-[#0B1354]/15 bg-white shadow-[0_8px_24px_rgba(11,19,84,0.06)]">
        <div className="h-1 bg-[#0B1354]" aria-hidden="true" />
        <div className="flex flex-wrap items-end justify-between gap-3 px-4 py-4 sm:px-5">
          <div className="min-w-0">
            <h4 className="text-base font-bold text-[#0B1354]">Default system columns</h4>
            <p className="mt-1 text-sm leading-relaxed text-[#717171]">
              Every file upload includes these columns. They stay in the template and cannot be removed.
            </p>
          </div>
          <p className="rounded-sm bg-[#EEF1F8] px-2.5 py-1.5 text-xs font-semibold text-[#0B1354] ring-1 ring-[#0B1354]/10">
            {standard.length} system column{standard.length === 1 ? '' : 's'}
          </p>
        </div>
        <ul className="grid grid-cols-1 gap-2 px-4 pb-4 sm:grid-cols-3 sm:px-5 sm:pb-5">
          {standard.map((field) => (
            <li key={field.key} className="min-w-0 rounded-sm border border-[#0B1354]/15 bg-[#F4F6FB] p-3">
              <span className="rounded-sm bg-[#0B1354]/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#0B1354]">
                System generated
              </span>
              <p className="mt-2 break-words text-sm font-semibold text-[#0B1354]">{field.label}</p>
              <p className="mt-0.5 break-all font-mono text-[11px] text-[#717171]">{field.key}</p>
            </li>
          ))}
        </ul>
      </section>

      <FieldSection
        title="Recommended"
        description="Select the extra columns you want in this dataset. Date of birth and age range cannot both be included."
      >
        {isLoading ? (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {Array.from({ length: 6 }, (_, index) => (
              <div key={index} className="h-14 animate-pulse rounded-sm bg-[#F4F4F5]" />
            ))}
          </div>
        ) : (
          <>
            {loadError ? (
              <p className="mb-3 text-sm text-[#52525B]">
                The latest field list could not be loaded.{' '}
                <button type="button" onClick={onRetry} className="font-semibold text-primary">
                  Try again
                </button>
              </p>
            ) : null}
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {recommended.map((field) => {
                const checked = selectedKeys.has(field.key);
                const partnerKey = !checked && field.exclusiveWith && selectedKeys.has(field.exclusiveWith)
                  ? field.exclusiveWith
                  : null;
                return (
                  <ChoiceTile
                    key={field.key}
                    field={field}
                    checked={checked}
                    locked={locked.has(field.key)}
                    blockedBy={partnerKey ? labels.get(partnerKey) || partnerKey : null}
                    onToggle={onToggle}
                  />
                );
              })}
            </div>
          </>
        )}
      </FieldSection>

      <FieldSection
        title="Your own columns"
        description="Select an existing company column, or type a new one and save it. Saving stores that column for the company, then includes it in this file."
      >
        {custom.length ? (
          <div className="mb-3 grid gap-2 sm:grid-cols-2">
            {custom.map((field) => (
              <ChoiceTile
                key={field.key}
                field={field}
                checked={selectedKeys.has(field.key)}
                locked={locked.has(field.key)}
                onToggle={onToggle}
              />
            ))}
          </div>
        ) : null}
        <form
          className="flex flex-col gap-2 sm:flex-row"
          onSubmit={(event) => {
            event.preventDefault();
            if (!addingCustom) onAddCustom();
          }}
        >
          <label className="min-w-0 flex-1">
            <span className="sr-only">Custom column name</span>
            <input
              value={customDraft}
              onChange={(event) => onCustomDraft(event.target.value)}
              placeholder="Column name, for example Loyalty ID"
              disabled={addingCustom}
              className="w-full rounded-sm border border-[#E4E4E7] bg-white px-3 py-2.5 text-sm text-[#0B1354] outline-none placeholder:text-[#A1A1AA] focus:border-primary focus:ring-2 focus:ring-primary/15 disabled:cursor-not-allowed disabled:opacity-60"
            />
          </label>
          <button
            type="submit"
            disabled={addingCustom || !String(customDraft || '').trim()}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-sm bg-primary px-3.5 py-2.5 text-sm font-semibold text-white hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {addingCustom ? <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2.5} /> : null}
            {addingCustom ? 'Saving…' : 'Save column'}
          </button>
        </form>
        {headingPreview ? (
          <p className="mt-1.5 text-xs text-[#717171]">
            Heading saved as: <span className="font-mono text-[#0B1354]">{headingPreview}</span>
          </p>
        ) : null}
        {customError ? <p className="mt-1.5 text-xs text-destructive">{customError}</p> : null}
      </FieldSection>
    </div>
  );
}
