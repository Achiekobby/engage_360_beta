import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  deleteAutomationMedia,
  uploadAutomationMedia,
} from '../services/customer-engagement/automationMedia';
import {
  AUTOMATION_SETTINGS_QUERY_KEY,
  getAutomationSettings,
  isAutomationKind,
  saveAutomationSettings,
} from '../services/customer-engagement/automationSettings';
import { useAppSelector } from '../store/hooks';

/** Saved settings for one automation kind, shaped as AutomationSettingsForm initial values. */
export function useAutomationSettings(kindId) {
  const token = useAppSelector((state) => state.auth.user?.token);
  const tokenType = useAppSelector((state) => state.auth.user?.tokenType) || 'Bearer';

  return useQuery({
    queryKey: [...AUTOMATION_SETTINGS_QUERY_KEY, kindId],
    enabled: isAutomationKind(kindId) && Boolean(token),
    // Always show what the server has when the page opens.
    // No cache once the page closes: a stale copy would reset the form while the user types.
    staleTime: 0,
    gcTime: 0,
    refetchOnMount: 'always',
    refetchOnWindowFocus: false,
    retry: false,
    queryFn: () => getAutomationSettings(kindId, { token, tokenType }),
  });
}

export function useSaveAutomationSettings(kindId) {
  const queryClient = useQueryClient();
  const token = useAppSelector((state) => state.auth.user?.token);
  const tokenType = useAppSelector((state) => state.auth.user?.tokenType) || 'Bearer';

  return useMutation({
    mutationFn: (values) => saveAutomationSettings(kindId, values, { token, tokenType }),
    // Keep the cache in step with what the server saved so reopening the page shows it.
    onSuccess: ({ values }) => {
      queryClient.setQueryData([...AUTOMATION_SETTINGS_QUERY_KEY, kindId], values);
    },
  });
}

/** Upload and remove run straight against the media API; they never touch the settings cache. */
export function useAutomationMedia(kindId) {
  const token = useAppSelector((state) => state.auth.user?.token);
  const tokenType = useAppSelector((state) => state.auth.user?.tokenType) || 'Bearer';

  const upload = useMutation({
    mutationFn: ({ slot, file }) => uploadAutomationMedia(kindId, slot, file, { token, tokenType }),
  });
  const remove = useMutation({
    mutationFn: ({ slot }) => deleteAutomationMedia(kindId, slot, { token, tokenType }),
  });

  return { upload, remove };
}
