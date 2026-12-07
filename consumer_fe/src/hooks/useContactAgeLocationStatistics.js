import { useQuery } from '@tanstack/react-query';
import {
  CONTACT_AGE_LOCATION_QUERY_KEY,
  getContactAgeLocationStatistics,
} from '../services/customer-engagement/contacts';
import { useAppSelector } from '../store/hooks';

export function useContactAgeLocationStatistics() {
  const token = useAppSelector((state) => state.auth.user?.token);
  const tokenType = useAppSelector((state) => state.auth.user?.tokenType) || 'Bearer';

  const query = useQuery({
    queryKey: [...CONTACT_AGE_LOCATION_QUERY_KEY, token || 'guest'],
    enabled: Boolean(token),
    staleTime: 1000 * 60,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    retry: (failureCount, error) => {
      if (error?.status === 429) return false;
      return failureCount < 1;
    },
    queryFn: () => getContactAgeLocationStatistics({ token, tokenType }),
  });

  return {
    ...query,
    ageLocation: query.data || null,
  };
}
