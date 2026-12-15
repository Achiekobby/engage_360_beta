import { useFormikContext } from 'formik';
import { clsx } from 'clsx';
import { ImagePlus, SlidersHorizontal } from 'lucide-react';

// `fields` lists the form values each segment owns, so the nav can flag the one holding an error.
export const SETTINGS_SEGMENTS = [
  {
    id: 'settings',
    label: 'Settings',
    title: 'Settings',
    description: 'Timing, message and offer details.',
    icon: SlidersHorizontal,
    fields: [
      'approvalOption',
      'alertDays',
      'sendingTime',
      'anniversaryTime',
      'channel',
      'title',
      'message',
      'callToAction',
      'customCtaLabel',
      'ctaLink',
      'offerSetup',
      'offerVisual',
      'description',
      'voucherCode',
      'offerExpiryDate',
      'price',
      'discountedPrice',
    ],
  },
  {
    id: 'media',
    label: 'Media',
    title: 'Banner & attachment',
    description: 'Upload files. They save on their own, separate from the settings.',
    icon: ImagePlus,
    fields: ['bannerName', 'attachmentName', 'attachmentType'],
  },
];

export default function AutomationSegmentNav({ activeIndex, onChange }) {
  const { errors, touched, submitCount } = useFormikContext();

  const onKeyDown = (event) => {
    const last = SETTINGS_SEGMENTS.length - 1;
    const next = {
      ArrowRight: Math.min(activeIndex + 1, last),
      ArrowLeft: Math.max(activeIndex - 1, 0),
      Home: 0,
      End: last,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    onChange(next);
    document.getElementById(`segment-tab-${SETTINGS_SEGMENTS[next].id}`)?.focus();
  };

  return (
    <div
      role="tablist"
      aria-label="Settings sections"
      onKeyDown={onKeyDown}
      className="grid grid-cols-2 gap-1 rounded-sm border border-[#EEF0F4] bg-[#F4F5F9] p-1"
    >
      {SETTINGS_SEGMENTS.map((segment, index) => {
        const Icon = segment.icon;
        const isActive = index === activeIndex;
        const hasError = segment.fields.some(
          (field) => errors[field] && (submitCount > 0 || touched[field]),
        );

        return (
          <button
            key={segment.id}
            id={`segment-tab-${segment.id}`}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-controls={`segment-panel-${segment.id}`}
            tabIndex={isActive ? 0 : -1}
            onClick={() => onChange(index)}
            className={clsx(
              'relative flex cursor-pointer items-center justify-center gap-2 rounded-sm px-2 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
              isActive
                ? 'bg-white text-primary shadow-sm'
                : 'text-[#5B5F7B] hover:bg-white/60 hover:text-[#0B1354]',
            )}
          >
            <span
              className={clsx(
                'flex h-6 w-6 shrink-0 items-center justify-center rounded-sm text-[11px]',
                isActive ? 'bg-primary text-white' : 'bg-white text-[#717171]',
              )}
              aria-hidden="true"
            >
              <Icon className="h-3.5 w-3.5" strokeWidth={2.25} />
            </span>
            <span>{segment.label}</span>
            {hasError ? (
              <>
                <span
                  className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#E5484D]"
                  aria-hidden="true"
                />
                <span className="sr-only">has errors</span>
              </>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
