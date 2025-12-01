import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface UserState {
  // Theme
  theme: 'light' | 'dark' | 'system';
  resolvedTheme: 'light' | 'dark';

  // User Preferences
  fontSize: 'small' | 'medium' | 'large';
  sendOnEnter: boolean;
  showCodeLineNumbers: boolean;

  // Actions
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  setResolvedTheme: (theme: 'light' | 'dark') => void;
  setFontSize: (size: 'small' | 'medium' | 'large') => void;
  setSendOnEnter: (value: boolean) => void;
  setShowCodeLineNumbers: (value: boolean) => void;
  toggleTheme: () => void;
}

export const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({
      theme: 'system',
      resolvedTheme: 'dark',
      fontSize: 'medium',
      sendOnEnter: true,
      showCodeLineNumbers: true,

      setTheme: (theme) => set({ theme }),

      setResolvedTheme: (resolvedTheme) => set({ resolvedTheme }),

      setFontSize: (fontSize) => set({ fontSize }),

      setSendOnEnter: (sendOnEnter) => set({ sendOnEnter }),

      setShowCodeLineNumbers: (showCodeLineNumbers) =>
        set({ showCodeLineNumbers }),

      toggleTheme: () => {
        const { theme, resolvedTheme } = get();
        if (theme === 'system') {
          set({ theme: resolvedTheme === 'dark' ? 'light' : 'dark' });
        } else {
          set({ theme: theme === 'dark' ? 'light' : 'dark' });
        }
      },
    }),
    {
      name: 'mindflow-user-storage',
    }
  )
);
