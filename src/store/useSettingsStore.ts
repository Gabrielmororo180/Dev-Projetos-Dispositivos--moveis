import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

interface SettingsState {
  hideValues: boolean;
  // Só vira true depois que a preferência salva foi lida do AsyncStorage.
  hydrated: boolean;
  toggleHideValues: () => void;
}

// Preferências do usuário que não pertencem ao banco financeiro. Ficam no AsyncStorage
// (módulo 02) para que o modo "Ocultar valores" continue ativo ao reabrir o app.
export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      hideValues: false,
      hydrated: false,
      toggleHideValues: () => set((state) => ({ hideValues: !state.hideValues })),
    }),
    {
      name: 'finpulse-settings',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ hideValues: state.hideValues }),
      onRehydrateStorage: () => () => useSettingsStore.setState({ hydrated: true }),
    },
  ),
);

// Até a preferência ser lida, os valores ficam ocultos para não expor o saldo por um instante.
export function useValuesHidden(): boolean {
  return useSettingsStore((state) => state.hideValues || !state.hydrated);
}
