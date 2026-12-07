import { useNavigate } from 'react-router-dom';
import { FolderOpen } from 'lucide-react';
import BulkUploadCustomersButton from './BulkUploadCustomersButton';
import PageBackButton from './PageBackButton';

export default function CollectionCustomersHeader({
  collection,
  onBulkUpload,
}) {
  const navigate = useNavigate();
  const backDetail = collection?.category || 'Categories';

  const backToCategory = () => {
    navigate('/customer-engagement/customers', {
      state: collection?.categoryId ? { categoryId: collection.categoryId } : null,
    });
  };

  return (
    <header className="relative overflow-hidden rounded-sm border border-[#EEF0F4] bg-white shadow-[0_4px_20px_rgba(11,19,84,0.04)]">
      <div
        className={`pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${collection?.accent || 'from-primary to-[#6B4FE0]'}`}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-10 -top-16 h-36 w-36 rounded-full bg-[radial-gradient(circle,rgba(15,118,110,0.08)_0%,rgba(58,16,205,0.05)_42%,transparent_72%)]"
        aria-hidden="true"
      />

      <div className="relative flex flex-col gap-5 px-5 py-5 lg:flex-row lg:items-center lg:justify-between lg:gap-6 lg:px-6 lg:py-6">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#717171]">
            <FolderOpen className="h-3.5 w-3.5 text-primary" strokeWidth={2} />
            {collection?.category ? <span>{collection.category}</span> : null}
            {collection?.category ? (
              <span className="text-[#D4D4D8]" aria-hidden="true">
                /
              </span>
            ) : null}
            <span className="min-w-0 break-words text-primary">{collection?.name}</span>
          </div>

          <h1 className="mt-2 break-words text-xl font-bold tracking-tight text-[#0B1354] sm:text-2xl">
            Collection uploads
          </h1>
          <p className="mt-1.5 text-sm text-[#717171] sm:text-base">
            Review bulk XLSX uploads for {collection?.name}, then open one to manage its contacts.
          </p>
        </div>

        <div className="flex w-full flex-col items-stretch gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end lg:w-auto">
          <PageBackButton onClick={backToCategory} detail={backDetail} />

          <span
            className="hidden h-8 w-px bg-[#EEF0F4] sm:block"
            aria-hidden="true"
          />

          <BulkUploadCustomersButton onClick={onBulkUpload} className="w-full sm:w-auto" />
        </div>
      </div>
    </header>
  );
}
