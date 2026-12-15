import { Plus } from 'lucide-react';
import ProfileCard from './ProfileCard';
import { FALLBACK_SOCIAL_STYLE, SOCIAL_STYLES, socialHandle } from './profileData';

export default function SocialsCard({ socials, onEdit }) {
  return (
    <ProfileCard title="Socials" onEdit={onEdit}>
      {socials.length === 0 ? (
        <button
          type="button"
          onClick={onEdit}
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-sm border border-dashed border-[#D9D4EE] px-4 py-5 text-sm font-semibold text-primary transition-colors hover:bg-[#F7F5FD] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
        >
          <Plus className="h-4 w-4" strokeWidth={2.25} aria-hidden="true" />
          Add a social account
        </button>
      ) : (
        <ul className="divide-y divide-[#F0F2F7]">
          {socials.map((social) => {
            const style = SOCIAL_STYLES[social.platform] || FALLBACK_SOCIAL_STYLE;
            const Icon = style.icon;

            return (
              <li key={social.platform}>
                <a
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-3 py-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                >
                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
                    style={{ backgroundColor: style.bg, color: style.fg }}
                  >
                    <Icon className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#8B92A5]">
                      {social.platform}
                    </span>
                    <span className="block truncate text-sm text-[#0B1354] group-hover:text-primary">
                      {socialHandle(social.url)}
                    </span>
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      )}
    </ProfileCard>
  );
}
