import { useMemo } from 'react';
import { useAppSelector } from '../store/hooks';
import { useBusinessCategories } from './useBusinessCategories';

const EMPTY_CONTACT = { name: '', email: '', phone: '' };

/** The signed-in company merged with any edits made on the profile page. */
export function useBusinessProfile() {
  const user = useAppSelector((state) => state.auth.user);
  const edits = useAppSelector((state) => state.profile.edits);
  const { data: categories = [] } = useBusinessCategories();

  return useMemo(() => {
    const businessCategoryId = edits.businessCategoryId ?? user?.businessCategoryId ?? '';

    return {
      businessName: edits.businessName ?? user?.name ?? '',
      businessCategoryId,
      businessType: categories.find((category) => category.id === String(businessCategoryId))?.name || '',
      location: edits.location ?? '',
      tagline: edits.tagline ?? '',
      description: edits.description ?? '',
      email: edits.email ?? user?.email ?? '',
      phone: edits.phone ?? user?.phone ?? '',
      whatsapp: edits.whatsapp ?? '',
      contact: { ...EMPTY_CONTACT, ...(edits.contact || {}) },
      socials: edits.socials ?? [],
      cover: edits.cover ?? null,
      logo: edits.logo ?? user?.logo ?? null,
      verified: Boolean(user?.emailVerifiedAt),
    };
  }, [user, edits, categories]);
}
