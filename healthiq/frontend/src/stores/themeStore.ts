import { create } from 'zustand';

function getInitialDarkMode(): boolean {
  try {
    return localStorage.getItem('theme') === 'dark';
  } catch {
    return false;
  }
}

function applyTheme(dark: boolean): void {
  try {
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  } catch {
    /* ignore */
  }
  document.documentElement.classList.toggle('dark', dark);
}

interface ThemeStore {
  isDark: boolean;
  toggle: () => void;
  setDark: (dark: boolean) => void;
}

export const useTheme = create<ThemeStore>((set) => ({
  isDark: getInitialDarkMode(),
  toggle: () =>
    set((state) => {
      const newDark = !state.isDark;
      applyTheme(newDark);
      return { isDark: newDark };
    }),
  setDark: (dark: boolean) => {
    applyTheme(dark);
    set({ isDark: dark });
  },
}));
