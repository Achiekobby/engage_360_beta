import { useQuery } from '@tanstack/react-query';
import {
  CONTACT_DEMOGRAPHICS_QUERY_KEY,
  getContactDemographics,
} from '../services/customer-engagement/contacts';
import { useAppSelector } from '../store/hooks';

export function useContactDemographics() {
  const token = useAppSelector((state) => state.auth.user?.token);
  const tokenType = useAppSelector((state) => state.auth.user?.tokenType) || 'Bearer';

  const query = useQuery({
    queryKey: [...CONTACT_DEMOGRAPHICS_QUERY_KEY, token || 'guest'],
    enabled: Boolean(token),
    staleTime: 1000 * 60,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    retry: (failureCount, error) => {
      if (error?.status === 429) return false;
      return failureCount < 1;
    },
    queryFn: () => getContactDemographics({ token, tokenType }),
  });

  return {
    ...query,
    demographics: query.data || null,
  };
}
