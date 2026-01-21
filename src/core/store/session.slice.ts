import { create } from 'zustand';

import type { AccountMode } from '@/core/config/env';

interface SessionState {
  mode: AccountMode;
  setMode: (mode: AccountMode) => void;
}

const DEFAULT_MODE: AccountMode = 'PAPER';

export const useSession = create<SessionState>((set) => ({
  mode: DEFAULT_MODE,
  setMode: (mode: AccountMode) => set({ mode }),
}));
