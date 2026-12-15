import { useNavigate } from 'react-router-dom';
import { ArrowLeft, FolderOpen, Plus, Upload } from 'lucide-react';

export default function ContactsPageHeader({
  collection,
  totalContacts = 0,
  uploadLabel = null,
  fromUploads = false,
  onAddContact,
  onBulkUpload,
}) {
  const navigate = useNavigate();

  const goBack = () => {
    if (fromUploads) {
      navigate(`/customer-engagement/customers/${collection?.id || ''}`, {
        state: collection ? { collection, categoryId: collection.categoryId } : null,
      });
      return;
    }

    navigate('/customer-engagement/customers', {
      state: collection?.categoryId ? { categoryId: collection.categoryId } : null,
    });
  };

  const backLabel = fromUploads ? 'Uploads' : 'Collections';

  return (
    <header className="relative overflow-hidden rounded-sm border border-[#EEF0F4] bg-white shadow-[0_4px_20px_rgba(11,19,84,0.04)]">
      <div
        className={`pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${collection?.accent || 'from-primary to-[#6B4FE0]'}`}
        aria-hidden="true"
      />
      <div className="relative flex flex-col gap-5 px-4 py-4 sm:px-6 sm:py-5 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#717171]">
            <FolderOpen className="h-3.5 w-3.5 shrink-0 text-primary" strokeWidth={2} />
            {collection?.category ? (
              <span className="max-w-full truncate">{collection.category}</span>
            ) : null}
            {collection?.category ? (
              <span className="text-[#D4D4D8]" aria-hidden="true">
                /
              </span>
            ) : null}
            <span className="max-w-full truncate text-primary" title={collection?.name || 'Collection'}>
              {collection?.name || 'Collection'}
            </span>
          </div>

          <div className="mt-1.5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h1 className="text-xl font-bold tracking-tight text-[#0B1354] sm:text-2xl">
              Contacts
            </h1>
            {totalContacts != null ? (
              <span className="text-sm font-semibold tabular-nums text-[#0F766E]">
                {Number(totalContacts).toLocaleString()} contact
                {Number(totalContacts) === 1 ? '' : 's'}
              </span>
            ) : null}
          </div>
          <p className="mt-1 max-w-3xl text-sm leading-relaxed text-[#717171]">
            Manage, search and review your contacts
            {collection?.name ? (
              <>
                {' '}
                in <span className="font-semibold text-[#0B1354]">{collection.name}</span>
              </>
            ) : null}
            {uploadLabel ? (
              <>
                {' '}
                from{' '}
                <span
                  className="inline-block max-w-[8.5rem] truncate align-bottom font-semibold text-[#0B1354] sm:max-w-[12rem] lg:max-w-[16rem]"
                  title={uploadLabel}
                >
                  {uploadLabel}
                </span>
              </>
            ) : null}
            .
          </p>
        </div>

        <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-center lg:w-auto lg:shrink-0">
          <button
            type="button"
            onClick={onBulkUpload}
            className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-sm border border-[#E4E4E7] bg-white px-4 py-2.5 text-sm font-semibold text-[#0B1354] transition-colors duration-200 hover:border-primary/30 hover:bg-[#F7F8FF] sm:w-auto"
          >
            <Upload className="h-4 w-4 shrink-0" strokeWidth={2} />
            Bulk upload
          </button>
          <button
            type="button"
            onClick={onAddContact}
            className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-sm bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-[0_4px_16px_rgba(58,16,205,0.28)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#320EB8] hover:shadow-[0_8px_24px_rgba(58,16,205,0.32)] sm:w-auto"
          >
            <Plus className="h-4 w-4 shrink-0" strokeWidth={2.5} />
            Add contact
          </button>
          <button
            type="button"
            onClick={goBack}
            aria-label={`Back to ${backLabel}`}
            title={`Back to ${backLabel}`}
            className="group inline-flex min-h-11 w-full shrink-0 cursor-pointer items-center justify-center rounded-sm border border-[#E4E4E7] bg-[#FAFBFC] text-[#0B1354] transition-all duration-200 hover:border-primary hover:bg-primary hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B1354]/20 focus-visible:ring-offset-2 sm:w-11"
          >
            <ArrowLeft
              className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-0.5"
              strokeWidth={2.25}
            />
          </button>
        </div>
      </div>
    </header>
  );
}
