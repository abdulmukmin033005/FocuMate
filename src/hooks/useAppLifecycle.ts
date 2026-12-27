import { useEffect } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { supabase } from '../../lib/supabase';

export function useAppLifecycle(onChange?: (state: AppStateStatus) => void) {
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        supabase.auth.startAutoRefresh();
      } else {
        supabase.auth.stopAutoRefresh();
      }
      onChange?.(state); 
    });

    return () => sub.remove(); 
  }, [onChange]);
}