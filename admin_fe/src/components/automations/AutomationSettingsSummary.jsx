import { Link } from 'react-router-dom';
import { AlertCircle, Loader2, RefreshCw } from 'lucide-react';
import { clsx } from 'clsx';
import { useAutomationSettings } from '../../hooks/useAutomationSettings';
import {
  ALERT_DAY_OPTIONS,
  APPROVAL_OPTIONS,
  SENDING_TIME_OPTIONS,
  getChannelLabel,
  getOptionLabel,
} from './overviewSettingsData';

function Setting({ label, children }) {
  return (
    <div className="min-w-0">
      <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#8B92A5]">{label}</dt>
      <dd className="mt-1 truncate text-sm font-medium text-[#0B1354]">{children}</dd>
    </div>
  );
}

/** Current settings for this automation kind, loaded from GET /api/automation/<kind>/settings. */
export default function AutomationSettingsSummary({ kindId }) {
  const { data, isPending, isError, error, isFetching, refetch } = useAutomationSettings(kindId);

  return (
    <section
      aria-label="Automation settings"
      className="rounded-xl border border-[#EEF0F4] bg-white px-4 py-4 sm:px-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h2 className="text-sm font-bold text-[#0B1354]">Automation settings</h2>
          {data ? (
            <span
              className={clsx(
                'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold',
                data.settings.enabled ? 'bg-[#E8F8EF] text-[#15803D]' : 'bg-[#F1F1F4] text-[#5B6275]',
              )}
            >
              <span
                className={clsx(
                  'h-1.5 w-1.5 rounded-full',
                  data.settings.enabled ? 'bg-[#15803D]' : 'bg-[#9AA0B4]',
                )}
                aria-hidden="true"
              />
              {data.settings.enabled ? 'Enabled' : 'Disabled'}
            </span>
          ) : null}
        </div>
        <Link
          to={`/automations/${kindId}/analytics?tab=overview`}
          className="text-sm font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
        >
          View full settings
        </Link>
      </div>

      {isPending ? (
        <p role="status" className="mt-3 flex items-center gap-2 text-sm text-[#717171]">
          <Loader2 className="h-4 w-4 animate-spin text-primary" aria-hidden="true" />
          Loading settings…
        </p>
      ) : null}

      {isError ? (
        <div role="alert" className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
          <span className="inline-flex items-center gap-2 text-[#B42318]">
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            {error?.message}
          </span>
          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="inline-flex cursor-pointer items-center gap-1.5 font-semibold text-primary hover:underline disabled:cursor-wait disabled:opacity-60"
          >
            <RefreshCw className={clsx('h-3.5 w-3.5', isFetching && 'animate-spin')} aria-hidden="true" />
            Try again
          </button>
        </div>
      ) : null}

      {data ? (
        <>
          <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
            <Setting label="Approval">{getOptionLabel(APPROVAL_OPTIONS, data.settings.approvalOption)}</Setting>
            <Setting label="Alert before">{getOptionLabel(ALERT_DAY_OPTIONS, data.settings.alertDays)}</Setting>
            <Setting label="Sending time">{getOptionLabel(SENDING_TIME_OPTIONS, data.settings.sendingTime)}</Setting>
            <Setting label="Channel">
              {data.settings.channel ? getChannelLabel(data.settings.channel) : '—'}
            </Setting>
          </dl>
          {!data.configured ? (
            <p className="mt-3 text-sm text-[#717171]">This automation has not been set up yet.</p>
          ) : null}
        </>
      ) : null}
    </section>
  );
}
