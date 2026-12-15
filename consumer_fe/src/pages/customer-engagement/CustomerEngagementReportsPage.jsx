import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import PageBackButton from '../../components/customer-engagement/customers/PageBackButton';
import ReportTabsNav from '../../components/customer-engagement/reports/ReportTabsNav';
import ReportTabPanels from '../../components/customer-engagement/reports/ReportTabPanels';
import { REPORT_TABS } from '../../components/customer-engagement/reports/reportsAnalyticsData';

const VALID_TAB_IDS = new Set(REPORT_TABS.map((tab) => tab.id));

export default function CustomerEngagementReportsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { backTo, backLabel } = useLocation().state || {};
  const tabFromUrl = searchParams.get('tab');
  // URL is the single source of truth; mirroring it into state caused a stale-effect revert.
  const activeTab = VALID_TAB_IDS.has(tabFromUrl) ? tabFromUrl : 'customer';

  const handleTabChange = (tabId) => {
    setSearchParams(tabId === 'customer' ? {} : { tab: tabId }, {
      replace: true,
      state: backTo ? { backTo, backLabel } : undefined,
    });
  };

  return (
    <>
      <ReportTabsNav activeTab={activeTab} onTabChange={handleTabChange} />

      <main className="mx-auto w-full max-w-8xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
        {backTo ? (
          <div className="mb-5">
            <PageBackButton onClick={() => navigate(backTo)} detail={backLabel} />
          </div>
        ) : null}
        <ReportTabPanels activeTab={activeTab} />
      </main>
    </>
  );
}
