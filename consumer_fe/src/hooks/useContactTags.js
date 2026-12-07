import { useQuery } from '@tanstack/react-query';
import { getContactTags } from '../services/customer-engagement/contacts';
import { useAppSelector } from '../store/hooks';

export function useContactTags() {
  const token = useAppSelector((state) => state.auth.user?.token);
  const tokenType = useAppSelector((state) => state.auth.user?.tokenType) || 'Bearer';

  const query = useQuery({
    queryKey: ['contact-tags', token || 'guest'],
    enabled: Boolean(token),
    staleTime: 1000 * 60 * 30,
    gcTime: 1000 * 60 * 60,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    retry: false,
    queryFn: () => getContactTags({ token, tokenType }),
  });

  return {
    ...query,
    tags: query.data || [],
  };
}
