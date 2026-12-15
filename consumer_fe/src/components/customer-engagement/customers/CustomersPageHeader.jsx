import { ArrowLeft, BarChart3, FolderOpen, Layers, Plus } from 'lucide-react';
import PageBackButton from './PageBackButton';

export default function CustomersPageHeader({
  category = null,
  collectionCount = 0,
  categoryCount = 0,
  onAddCategory,
  onAddCollection,
  onViewAnalytics,
  onBack,
  onBackToDashboard,
}) {
  const insideCategory = Boolean(category);

  return (
    <header className="relative overflow-hidden rounded-sm border border-[#EEF0F4] bg-white shadow-[0_4px_20px_rgba(11,19,84,0.04)]">
      <div
        className={`pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${
          category?.accent || 'from-primary via-[#0F766E] to-[#E67E22]'
        }`}
        aria-hidden="true"
      />
      <div
        className={`pointer-events-none absolute -right-16 -top-20 h-40 w-40 rounded-full ${
          category?.wash || 'bg-[radial-gradient(circle,rgba(58,16,205,0.08)_0%,transparent_70%)]'
        }`}
        aria-hidden="true"
      />

      <div className="relative flex flex-col gap-5 px-5 py-5 lg:flex-row lg:items-center lg:justify-between lg:gap-6 lg:px-6 lg:py-6">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#717171]">
            {insideCategory ? (
              <>
                <FolderOpen className="h-3.5 w-3.5 text-primary" strokeWidth={2} />
                <span>Categories</span>
                <span className="text-[#D4D4D8]" aria-hidden="true">
                  /
                </span>
                <span className="min-w-0 break-words text-primary">{category.name}</span>
              </>
            ) : (
              <>
                <Layers className="h-3.5 w-3.5 text-primary" strokeWidth={2} />
                <span>Customer Engagement</span>
                <span className="text-[#D4D4D8]" aria-hidden="true">
                  /
                </span>
                <span className="text-primary">Customers</span>
              </>
            )}
          </div>

          <h1 className="mt-2 break-words text-xl font-bold tracking-tight text-[#0B1354] sm:text-2xl lg:text-[1.75rem]">
            {insideCategory ? category.name : 'Customer categories'}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#717171] sm:text-base">
            {insideCategory
              ? 'Create collections in this category. Contacts are uploaded and stored inside a collection.'
              : 'Create a category, then add collections inside it. Each collection is where contacts are stored.'}
          </p>
        </div>

        <div className="flex w-full flex-col items-stretch gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end lg:w-auto">
          {insideCategory ? (
            <>
              <PageBackButton onClick={onBack} detail="Categories" />
              <span
                className="hidden h-8 w-px bg-[#EEF0F4] sm:block"
                aria-hidden="true"
              />
              <button
                type="button"
                onClick={onAddCollection}
                className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-sm bg-primary px-3 py-2.5 text-sm font-semibold text-white shadow-[0_4px_16px_rgba(58,16,205,0.28)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#320EB8] hover:shadow-[0_8px_24px_rgba(58,16,205,0.32)] sm:w-auto sm:px-4"
              >
                <Plus className="h-4 w-4 shrink-0" strokeWidth={2.5} />
                Add Collection
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={onViewAnalytics}
                className="inline-flex min-h-11 w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-sm border border-[#E4E4E7] bg-white px-4 py-2.5 text-sm font-semibold text-[#0B1354] transition-colors duration-200 hover:border-primary/30 hover:bg-[#F7F8FF] sm:w-auto"
              >
                <BarChart3 className="h-4 w-4" strokeWidth={2} />
                View Analytics
              </button>
              <button
                type="button"
                onClick={onAddCategory}
                className="inline-flex min-h-11 w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-sm bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-[0_4px_16px_rgba(58,16,205,0.28)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#320EB8] hover:shadow-[0_8px_24px_rgba(58,16,205,0.32)] sm:w-auto"
              >
                <Plus className="h-4 w-4" strokeWidth={2.5} />
                Customer Category
              </button>
              <button
                type="button"
                onClick={onBackToDashboard}
                aria-label="Back to Dashboard"
                title="Back to Dashboard"
                className="group inline-flex min-h-11 w-full shrink-0 cursor-pointer items-center justify-center rounded-sm border border-[#E4E4E7] bg-[#FAFBFC] text-[#0B1354] transition-all duration-200 hover:border-primary hover:bg-primary hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B1354]/20 focus-visible:ring-offset-2 sm:w-11"
              >
                <ArrowLeft
                  className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-0.5"
                  strokeWidth={2.25}
                />
              </button>
            </>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 border-t border-[#F0F2F7] px-5 py-3 sm:px-6">
        {insideCategory ? (
          <>
            <span className={`inline-flex h-7 w-7 items-center justify-center rounded-sm ${category.iconBg}`}>
              <FolderOpen className="h-4 w-4" strokeWidth={2} />
            </span>
            <span className="text-sm text-[#717171]">
              <span className="font-semibold text-[#0B1354]">{collectionCount} collections</span> in{' '}
              {category.name}
            </span>
          </>
        ) : (
          <>
            <Layers className="h-4 w-4 text-primary" strokeWidth={2} />
            <span className="text-sm text-[#717171]">
              <span className="font-semibold text-[#0B1354]">{categoryCount} categories</span> in your
              workspace
            </span>
          </>
        )}
      </div>
    </header>
  );
}
