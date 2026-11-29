import { useEffect, useState } from 'react';
import { AppState, AppStateStatus } from 'react-native';

export function useAppState(): AppStateStatus {
  const [status, setStatus] = useState<AppStateStatus>(
    (AppState.currentState ?? 'active') as AppStateStatus
  );

  useEffect(() => {
    const subscription = AppState.addEventListener('change', setStatus);
    return () => subscription.remove();
  }, []);

  return status;
}
