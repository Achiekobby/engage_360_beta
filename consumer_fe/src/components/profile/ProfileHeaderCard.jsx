import { useRef, useState } from 'react';
import { BadgeCheck, Camera, ImagePlus, Loader2, MapPin, Tag } from 'lucide-react';
import { prepareImage } from '../../utils/imageUpload';
import { notifyError } from '../../utils/toast';

const AVATAR_PLACEHOLDER = '/images/business_profile.png';

function ImagePicker({ inputRef, onPick }) {
  return (
    <input
      ref={inputRef}
      type="file"
      accept="image/jpeg,image/png,image/webp"
      className="sr-only"
      tabIndex={-1}
      onChange={(event) => {
        const file = event.target.files?.[0];
        event.target.value = '';
        if (file) onPick(file);
      }}
    />
  );
}

export default function ProfileHeaderCard({ profile, onChangeImage }) {
  const coverInput = useRef(null);
  const logoInput = useRef(null);
  const [busy, setBusy] = useState(null);
  // The company logo from the API may be a missing or relative URL; fall back to the placeholder.
  const [failedLogo, setFailedLogo] = useState(null);
  const logoSrc = profile.logo && profile.logo !== failedLogo ? profile.logo : null;

  const pick = (kind, options) => async (file) => {
    setBusy(kind);
    try {
      onChangeImage(kind, await prepareImage(file, options));
    } catch (error) {
      notifyError(error.message);
    } finally {
      setBusy(null);
    }
  };

  return (
    <header className="overflow-hidden rounded-sm border border-[#EEF0F4] bg-white shadow-[0_2px_10px_rgba(11,19,84,0.04)]">
      <div className="relative h-36 bg-gradient-to-r from-[#3A10CD] via-[#5B2FE0] to-[#0B1354] sm:h-44">
        {profile.cover ? (
          <img src={profile.cover} alt="" className="h-full w-full object-cover" />
        ) : null}
        <button
          type="button"
          onClick={() => coverInput.current?.click()}
          disabled={busy === 'cover'}
          className="absolute right-3 top-3 inline-flex h-9 cursor-pointer items-center gap-2 rounded-sm bg-white/95 px-3 text-sm font-semibold text-[#0B1354] shadow-sm transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:cursor-wait"
        >
          {busy === 'cover' ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <ImagePlus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          )}
          {profile.cover ? 'Change cover' : 'Add cover'}
        </button>
        <ImagePicker inputRef={coverInput} onPick={pick('cover', { maxWidth: 1600, maxHeight: 560 })} />
      </div>

      <div className="flex flex-col gap-4 px-5 pb-5 sm:flex-row sm:items-end sm:gap-5 sm:px-6">
        <div className="relative -mt-12 h-24 w-24 shrink-0 sm:-mt-14 sm:h-28 sm:w-28">
          <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-full border-4 border-white bg-[#EDE8F8] shadow-[0_4px_16px_rgba(11,19,84,0.12)]">
            <img
              src={logoSrc || AVATAR_PLACEHOLDER}
              alt={logoSrc ? `${profile.businessName} logo` : ''}
              onError={() => logoSrc && setFailedLogo(logoSrc)}
              className="h-full w-full object-cover"
            />
          </div>
          <button
            type="button"
            onClick={() => logoInput.current?.click()}
            disabled={busy === 'logo'}
            aria-label="Change logo"
            className="absolute bottom-0.5 right-0.5 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#E4E4E7] bg-white text-primary shadow-sm transition-colors hover:bg-[#F7F8FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:cursor-wait"
          >
            {busy === 'logo' ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Camera className="h-3.5 w-3.5" strokeWidth={2.25} aria-hidden="true" />
            )}
          </button>
          <ImagePicker inputRef={logoInput} onPick={pick('logo', { maxWidth: 320 })} />
        </div>

        <div className="min-w-0 flex-1 pt-1 sm:pt-4">
          <div className="flex items-center gap-2">
            <h1 className="min-w-0 break-words text-xl font-bold tracking-tight text-[#0B1354] sm:text-2xl">
              {profile.businessName || 'Your business'}
            </h1>
            {profile.verified ? (
              <BadgeCheck
                className="h-5 w-5 shrink-0 text-[#2563EB]"
                strokeWidth={2.25}
                role="img"
                aria-label="Verified business"
              />
            ) : null}
          </div>
          {profile.tagline ? (
            <p className="mt-0.5 text-sm text-[#717171]">{profile.tagline}</p>
          ) : null}

          {profile.businessType || profile.location ? (
            <ul className="mt-2.5 flex flex-wrap gap-2">
              {profile.businessType ? (
                <li className="inline-flex items-center gap-1.5 rounded-sm bg-[#F7F5FD] px-2.5 py-1 text-xs font-semibold text-primary">
                  <Tag className="h-3 w-3" strokeWidth={2.25} aria-hidden="true" />
                  {profile.businessType}
                </li>
              ) : null}
              {profile.location ? (
                <li className="inline-flex items-center gap-1.5 rounded-sm bg-[#F7F5FD] px-2.5 py-1 text-xs font-semibold text-primary">
                  <MapPin className="h-3 w-3" strokeWidth={2.25} aria-hidden="true" />
                  {profile.location}
                </li>
              ) : null}
            </ul>
          ) : null}
        </div>
      </div>
    </header>
  );
}
