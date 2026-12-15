import { useMemo, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { AlertCircle, Loader2, RefreshCw } from 'lucide-react';
import { Reveal } from '../../components/motion';
import AutomationInsightNav from '../../components/customer-engagement/automations/AutomationInsightNav';
import AutomationSettingsForm from '../../components/customer-engagement/automations/AutomationSettingsForm';
import { getSettingsCopy } from '../../components/customer-engagement/automations/settingsData';
import { useAutomationSettings, useSaveAutomationSettings } from '../../hooks/useAutomationSettings';
import { notifyError, notifySuccess } from '../../utils/toast';
import { useAppDispatch } from '../../store/hooks';
import { isAutomationKind } from '../../services/customer-engagement/automationSettings';
import {
  getKindMeta,
  getKindsForType,
} from '../../components/customer-engagement/automations/automationsData';
import { CUSTOMER_ENGAGEMENT_BASE } from '../../components/customer-engagement/customerEngagementNavData';

function resolveKindMeta(kindId) {
  return (
    getKindsForType('customers').find((kind) => kind.id === kindId) ||
    getKindsForType('calendar').find((kind) => kind.id === kindId) ||
    getKindMeta('customers', 'birthday')
  );
}

export default function CustomerEngagementAutomationSettingsPage() {
  const { kindId = 'birthday' } = useParams();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const copy = useMemo(() => getSettingsCopy(kindId), [kindId]);
  const kindMeta = useMemo(() => resolveKindMeta(kindId), [kindId]);
  const backPath = `${CUSTOMER_ENGAGEMENT_BASE}/automations`;
  const { data: initialValues, isPending, isError, error, isFetching, refetch } =
    useAutomationSettings(kindId);
  const saveSettings = useSaveAutomationSettings(kindId);

  // Only birthday, welcome, anniversary and holidays have settings; anything else goes back to the list.
  if (!isAutomationKind(kindId)) return <Navigate to={backPath} replace />;

  return (
    <main className="mx-auto w-full max-w-8xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
      <Reveal when="load" variant="fadeUp" delay={0.04}>
        <div className="mb-6">
          <AutomationInsightNav kindId={kindId} activeTab="overview" backPath={backPath} />
        </div>
      </Reveal>

      <Reveal when="load" variant="fadeUp" delay={0.06}>
        <div className="mb-5 flex flex-wrap items-center gap-2 text-xs font-medium text-[#717171]">
          <Link to={backPath} className="hover:text-primary">
            Automations
          </Link>
          <span className="text-[#D4D4D8]" aria-hidden="true">
            /
          </span>
          <span className="text-primary">{kindMeta?.title || 'Birthday'}</span>
          <span className="text-[#D4D4D8]" aria-hidden="true">
            /
          </span>
          <span className="text-primary">Overview</span>
        </div>
      </Reveal>

      {isPending ? (
        <div
          role="status"
          className="flex items-center justify-center gap-2.5 rounded-sm border border-[#EEF0F4] bg-white px-6 py-20 text-sm text-[#717171]"
        >
          <Loader2 className="h-4 w-4 animate-spin text-primary" aria-hidden="true" />
          Loading your settings…
        </div>
      ) : isError ? (
        <div
          role="alert"
          className="flex flex-col items-center gap-3 rounded-sm border border-[#F5D0D0] bg-[#FFF7F7] px-6 py-14 text-center"
        >
          <AlertCircle className="h-6 w-6 text-[#B42318]" strokeWidth={2} aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold text-[#0B1354]">Could not load your settings</p>
            <p className="mt-1 text-sm text-[#717171]">{error?.message}</p>
          </div>
          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="inline-flex cursor-pointer items-center gap-2 rounded-sm border border-primary bg-white px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-[#F7F8FF] disabled:cursor-wait disabled:opacity-60"
          >
            <RefreshCw className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`} aria-hidden="true" />
            Try again
          </button>
        </div>
      ) : (
        <AutomationSettingsForm
          kindId={kindId}
          initialValues={initialValues}
          title={copy.title}
          subtitle={copy.subtitle}
          onClose={() => navigate(backPath)}
          onSaved={async (values) => {
            try {
              const saved = await saveSettings.mutateAsync(values);
              dispatch(
                notifySuccess(saved.message || 'Automation settings saved successfully.', {
                  title: 'Settings saved',
                }),
              );
            } catch (saveError) {
              dispatch(notifyError(saveError.message, { title: 'Settings not saved' }));
              throw saveError;
            }
          }}
        />
      )}
    </main>
  );
}
