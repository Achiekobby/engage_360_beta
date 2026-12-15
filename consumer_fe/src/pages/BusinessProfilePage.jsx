import { useState } from 'react';
import { Mail, Phone } from 'lucide-react';
import { Reveal } from '../components/motion';
import ProfileCard, { InfoField } from '../components/profile/ProfileCard';
import ProfileHeaderCard from '../components/profile/ProfileHeaderCard';
import ProfileCompleteness from '../components/profile/ProfileCompleteness';
import SocialsCard from '../components/profile/SocialsCard';
import ProfileEditDrawer from '../components/profile/ProfileEditDrawer';
import { useBusinessProfile } from '../hooks/useBusinessProfile';
import { useAppDispatch } from '../store/hooks';
import { updateProfile } from '../store/slices/profileSlice';
import { notifySuccess } from '../utils/toast';

const initialsOf = (name) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('');

export default function BusinessProfilePage() {
  const profile = useBusinessProfile();
  const dispatch = useAppDispatch();
  const [editing, setEditing] = useState(null);

  const save = (changes) => {
    dispatch(updateProfile(changes));
    setEditing(null);
    notifySuccess('Profile updated');
  };

  const changeImage = (kind, dataUrl) => {
    dispatch(updateProfile({ [kind]: dataUrl }));
    notifySuccess(kind === 'logo' ? 'Logo updated' : 'Cover photo updated');
  };

  // Checklist items for images open the file picker via the header, so route them to the top.
  const openSection = (section) => {
    if (section === 'logo' || section === 'cover') {
      document.getElementById('profile-header')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    setEditing(section);
  };

  const { contact } = profile;

  return (
    <>
      <div className="space-y-6">
          <Reveal variant="fadeUp" amount={0.1}>
            <div id="profile-header" className="scroll-mt-24">
              <ProfileHeaderCard profile={profile} onChangeImage={changeImage} />
            </div>
          </Reveal>

          <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_21rem]">
            <div className="space-y-6">
              <ProfileCard title="Description & tagline" onEdit={() => setEditing('about')}>
                <dl className="space-y-4">
                  <InfoField
                    label="Brief description"
                    value={profile.description}
                    addLabel="Add a description"
                    onAdd={() => setEditing('about')}
                  />
                  <InfoField
                    label="Tagline"
                    value={profile.tagline}
                    addLabel="Add a tagline"
                    onAdd={() => setEditing('about')}
                  />
                </dl>
              </ProfileCard>

              <ProfileCard title="Basic details" onEdit={() => setEditing('details')}>
                <dl className="grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2">
                  <InfoField label="Business name" value={profile.businessName} />
                  <InfoField
                    label="Business type"
                    value={profile.businessType}
                    addLabel="Choose a type"
                    onAdd={() => setEditing('details')}
                  />
                  <InfoField
                    label="Location"
                    value={profile.location}
                    addLabel="Add location"
                    onAdd={() => setEditing('details')}
                  />
                  <InfoField label="Email" value={profile.email} />
                  <InfoField label="Phone number" value={profile.phone} />
                  <InfoField
                    label="WhatsApp number"
                    value={profile.whatsapp}
                    addLabel="Add WhatsApp"
                    onAdd={() => setEditing('details')}
                  />
                </dl>
              </ProfileCard>

              <ProfileCard title="Contact person" onEdit={() => setEditing('contact')}>
                {contact.name ? (
                  <>
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EDE8F8] text-sm font-bold text-primary">
                        {initialsOf(contact.name)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#0B1354]">{contact.name}</p>
                        <p className="text-xs text-[#717171]">Primary contact</p>
                      </div>
                    </div>
                    <dl className="mt-4 grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2">
                      <InfoField label="Email" value={contact.email} addLabel="Add email" onAdd={() => setEditing('contact')} />
                      <InfoField label="Phone number" value={contact.phone} addLabel="Add phone" onAdd={() => setEditing('contact')} />
                    </dl>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setEditing('contact')}
                    className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-sm border border-dashed border-[#D9D4EE] px-4 py-5 text-sm font-semibold text-primary transition-colors hover:bg-[#F7F5FD] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                  >
                    <Mail className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                    <Phone className="-ml-1 h-4 w-4" strokeWidth={2} aria-hidden="true" />
                    Add a contact person
                  </button>
                )}
              </ProfileCard>
            </div>

            <div className="space-y-6">
              <ProfileCompleteness profile={profile} onFix={openSection} />
              <SocialsCard socials={profile.socials} onEdit={() => setEditing('socials')} />
            </div>
          </div>
        </div>

      <ProfileEditDrawer
        section={editing}
        profile={profile}
        onClose={() => setEditing(null)}
        onSave={save}
      />
    </>
  );
}
