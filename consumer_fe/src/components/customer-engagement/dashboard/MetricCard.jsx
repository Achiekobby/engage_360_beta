import {
  AlertCircle,
  CheckCircle,
  Copy,
  Files,
  FolderTree,
  Eye,
  Gauge,
  Mail,
  MapPin,
  MousePointerClick,
  PhoneOff,
  Smartphone,
  TrendingUp,
  UserCheck,
  UserMinus,
  UserPlus,
  Users,
} from 'lucide-react';

const ICONS = {
  users: Users,
  userPlus: UserPlus,
  userCheck: UserCheck,
  userMinus: UserMinus,
  checkCircle: CheckCircle,
  alertCircle: AlertCircle,
  copy: Copy,
  phoneOff: PhoneOff,
  folderTree: FolderTree,
  files: Files,
  trending: TrendingUp,
  smartphone: Smartphone,
  mail: Mail,
  gauge: Gauge,
  mapPin: MapPin,
  eye: Eye,
  pointer: MousePointerClick,
};

export default function MetricCard({ label, value, change, hint, icon, accent, bar }) {
  const Icon = ICONS[icon] || TrendingUp;

  return (
    <article className="group relative flex h-full items-center gap-3.5 overflow-hidden rounded-sm border border-[#EEF0F4] bg-white py-3.5 pl-5 pr-4 shadow-[0_2px_10px_rgba(11,19,84,0.04)] transition-all duration-200 hover:border-[#E0E3EA] hover:shadow-[0_6px_18px_rgba(11,19,84,0.07)]">
      <span
        className={`absolute inset-y-0 left-0 w-1 bg-gradient-to-b ${bar}`}
        aria-hidden="true"
      />

      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-sm ${accent}`}
      >
        <Icon className="h-[18px] w-[18px]" strokeWidth={2} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-medium text-[#717171]">{label}</p>
        <div className="mt-0.5 flex items-baseline gap-2">
          <p className="text-2xl font-bold leading-tight tracking-tight text-[#0B1354]">
            {value}
          </p>
          {change == null ? null : (
            <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#0F766E]">
              <TrendingUp className="h-3 w-3" strokeWidth={2.5} aria-hidden="true" />
              {change}%
            </span>
          )}
        </div>
        <p className="mt-0.5 truncate text-xs text-[#8B92A5]">{hint || 'Last 30 days'}</p>
      </div>
    </article>
  );
}
