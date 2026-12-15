import { useQuery } from '@tanstack/react-query';
import { useAppSelector } from '../store/hooks';
import { getAutomationSettings } from '../services/automations';

export const automationSettingsKey = (kindId) => ['automation-settings', kindId];

export function useAutomationSettings(kindId) {
  const user = useAppSelector((state) => state.auth.user);

  return useQuery({
    queryKey: automationSettingsKey(kindId),
    queryFn: ({ signal }) =>
      getAutomationSettings(kindId, { token: user?.token, tokenType: user?.tokenType, signal }),
    staleTime: 1000 * 60,
  });
}
