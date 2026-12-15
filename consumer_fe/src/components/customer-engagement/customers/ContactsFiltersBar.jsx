import { ChevronDown, X } from 'lucide-react';
import { FORM_OPTIONS } from './collectionCustomersData';
import CollectionCustomersToolbar from './CollectionCustomersToolbar';

export default function ContactsFiltersBar({
  searchQuery,
  onSearchChange,
  selectedCount,
  onRefresh,
  onDeleteSelected,
  onExport,
  gender,
  location,
  onGenderChange,
  onLocationChange,
  onClearFilters,
  filtersOpen,
  onToggleFilters,
}) {
  const activeFilters = [
    gender ? { key: 'gender', label: `Gender: ${gender}` } : null,
    location ? { key: 'location', label: `Location: ${location}` } : null,
  ].filter(Boolean);

  const selectClass =
    'h-10 w-full cursor-pointer appearance-none rounded-sm border border-[#E4E4E7] bg-white pl-3 pr-9 text-sm text-[#0B1354] outline-none transition-all duration-200 hover:border-[#D4D4D8] focus:border-primary/40 focus:ring-2 focus:ring-primary/10';

  return (
    <section className="overflow-hidden rounded-sm border border-[#EEF0F4] bg-white shadow-[0_4px_20px_rgba(11,19,84,0.05)]">
      <CollectionCustomersToolbar
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        selectedCount={selectedCount}
        onRefresh={onRefresh}
        onDeleteSelected={onDeleteSelected}
        onFilter={onToggleFilters}
        onExport={onExport}
        filtersOpen={filtersOpen}
        activeFilterCount={activeFilters.length}
      />

      {/* Grid-rows 0fr -> 1fr animates height without measuring content. */}
      <div
        id="contacts-filter-panel"
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ${
          filtersOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        }`}
        aria-hidden={!filtersOpen}
        inert={!filtersOpen}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="border-t border-[#F0F2F7] bg-[#FAFBFC] px-3 py-4 sm:px-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <label className="block text-sm">
                <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#717171]">
                  Gender
                </span>
                <div className="relative">
                  <select
                    value={gender}
                    onChange={(event) => onGenderChange(event.target.value)}
                    className={selectClass}
                  >
                    <option value="">All genders</option>
                    {FORM_OPTIONS.genders.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8B92A5]"
                    strokeWidth={2}
                  />
                </div>
              </label>

              <label className="block text-sm">
                <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#717171]">
                  Location
                </span>
                <div className="relative">
                  <select
                    value={location}
                    onChange={(event) => onLocationChange(event.target.value)}
                    className={selectClass}
                  >
                    <option value="">All locations</option>
                    {FORM_OPTIONS.locations.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8B92A5]"
                    strokeWidth={2}
                  />
                </div>
              </label>

              <div className="flex items-end sm:col-span-2 lg:col-span-2 lg:justify-end">
                <button
                  type="button"
                  onClick={onClearFilters}
                  disabled={activeFilters.length === 0}
                  className="h-10 cursor-pointer rounded-sm px-3 text-sm font-semibold text-[#717171] transition-colors hover:text-primary disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:text-[#717171]"
                >
                  Clear filters
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {activeFilters.length ? (
        <div className="flex flex-wrap items-center gap-2 border-t border-[#F0F2F7] px-3 py-2.5 sm:px-4">
          <span className="text-xs font-medium text-[#8B92A5]">Active:</span>
          {activeFilters.map((filter) => (
            <button
              key={filter.key}
              type="button"
              onClick={() => {
                if (filter.key === 'gender') onGenderChange('');
                if (filter.key === 'location') onLocationChange('');
              }}
              aria-label={`Remove filter ${filter.label}`}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm bg-[#F7F8FF] px-2.5 py-1 text-xs font-semibold text-primary ring-1 ring-primary/15 transition-colors hover:bg-primary hover:text-white"
            >
              {filter.label}
              <X className="h-3 w-3" strokeWidth={2.5} />
            </button>
          ))}
        </div>
      ) : null}
    </section>
  );
}
