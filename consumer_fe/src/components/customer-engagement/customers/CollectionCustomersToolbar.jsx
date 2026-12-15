import { Download, RefreshCw, Search, SlidersHorizontal, Trash2 } from 'lucide-react';
import { clsx } from 'clsx';

const ICON_BUTTON =
  'inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-sm border border-[#E4E4E7] bg-white text-[#717171] transition-colors duration-200 hover:border-primary/30 hover:bg-[#F7F8FF] hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20';

const TEXT_BUTTON =
  'inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-sm border px-3.5 text-sm font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20';

export default function CollectionCustomersToolbar({
  searchQuery,
  onSearchChange,
  selectedCount,
  onRefresh,
  onDeleteSelected,
  onFilter,
  onExport,
  filtersOpen = false,
  activeFilterCount = 0,
}) {
  const hasSelection = selectedCount > 0;

  return (
    <div className="flex flex-col gap-3 p-3 sm:p-4 lg:flex-row lg:items-center lg:justify-between">
      <div className="relative min-w-0 flex-1 lg:max-w-md">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8B92A5]"
          strokeWidth={2}
        />
        <input
          type="search"
          value={searchQuery}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search customers..."
          aria-label="Search customers"
          className="h-10 w-full rounded-sm border border-[#E4E4E7] bg-[#FAFBFC] pl-10 pr-4 text-sm text-[#0B1354] outline-none transition-all duration-200 placeholder:text-[#8B92A5] focus:border-primary/40 focus:bg-white focus:ring-2 focus:ring-primary/10"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={onRefresh} className={ICON_BUTTON} aria-label="Refresh" title="Refresh">
          <RefreshCw className="h-4 w-4" strokeWidth={2} />
        </button>

        <button
          type="button"
          onClick={onDeleteSelected}
          disabled={!hasSelection}
          className={clsx(
            TEXT_BUTTON,
            'border-[#E4E4E7] bg-white font-medium text-[#717171] hover:border-[#E53935]/30 hover:bg-[#FEECEC] hover:text-[#E53935] disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:border-[#E4E4E7] disabled:hover:bg-white disabled:hover:text-[#717171]',
          )}
        >
          <Trash2 className="h-4 w-4" strokeWidth={2} />
          Delete{hasSelection ? ` (${selectedCount})` : ''}
        </button>

        <span className="hidden h-6 w-px bg-[#EEF0F4] sm:block" aria-hidden="true" />

        <button
          type="button"
          onClick={onFilter}
          aria-expanded={filtersOpen}
          aria-controls="contacts-filter-panel"
          className={clsx(
            TEXT_BUTTON,
            filtersOpen || activeFilterCount > 0
              ? 'border-primary/30 bg-[#F7F8FF] text-primary'
              : 'border-[#E4E4E7] bg-white text-[#0B1354] hover:border-primary/30 hover:bg-[#F7F8FF] hover:text-primary',
          )}
        >
          <SlidersHorizontal className="h-4 w-4" strokeWidth={2} />
          Filters
          {activeFilterCount > 0 ? (
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[11px] font-bold leading-none text-white">
              {activeFilterCount}
            </span>
          ) : null}
        </button>

        <button
          type="button"
          onClick={onExport}
          className={clsx(
            TEXT_BUTTON,
            'border-[#E4E4E7] bg-white text-[#0B1354] hover:border-primary/30 hover:bg-[#F7F8FF] hover:text-primary',
          )}
        >
          <Download className="h-4 w-4" strokeWidth={2} />
          Export
        </button>
      </div>
    </div>
  );
}
