import { useEffect, useState } from 'react';
import { globalAppStore, type AppGlobalState } from '../../store/appStore.ts';

export function useAppStore(): {
  state: AppGlobalState;
  dict: ReturnType<typeof globalAppStore.getTranslations>;
  store: typeof globalAppStore;
} {
  const [state, setState] = useState<AppGlobalState>(() => globalAppStore.getState());

  useEffect(() => {
    void globalAppStore.ensureInitialized();
    const unsubscribe = globalAppStore.subscribe((nextState) => {
      setState(nextState);
    });
    return unsubscribe;
  }, []);

  return {
    state,
    dict: globalAppStore.getTranslations(),
    store: globalAppStore,
  };
}
