import { createContext, useEffect, useMemo, useState } from 'react';

export const ThemeContext = createContext({
  theme: 'light',
  fontScale: 'normal',
  dyslexicUi: false,
  setTheme: () => {},
  toggleTheme: () => {},
  setFontScale: () => {},
  setDyslexicUi: () => {},
});

const THEME_KEY = 'kitabghar_theme';
const FONT_SCALE_KEY = 'kitabghar_font_scale';
const DYSLEXIC_KEY = 'kitabghar_dyslexic_ui';

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem(THEME_KEY);
    if (['light', 'dark', 'sepia', 'high-contrast'].includes(saved)) return saved;
    return 'light';
  });

  const [fontScale, setFontScale] = useState(() => localStorage.getItem(FONT_SCALE_KEY) || 'normal');
  const [dyslexicUi, setDyslexicUi] = useState(() => localStorage.getItem(DYSLEXIC_KEY) === 'true');

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('dark', 'theme-sepia', 'theme-high-contrast', 'dyslexic-ui', 'scale-large');

    if (theme === 'dark') {
      root.classList.add('dark');
    } else if (theme === 'sepia') {
      root.classList.add('theme-sepia');
    } else if (theme === 'high-contrast') {
      root.classList.add('theme-high-contrast');
    }

    if (fontScale === 'large') root.classList.add('scale-large');
    if (dyslexicUi) root.classList.add('dyslexic-ui');

    localStorage.setItem(THEME_KEY, theme);
    localStorage.setItem(FONT_SCALE_KEY, fontScale);
    localStorage.setItem(DYSLEXIC_KEY, String(dyslexicUi));
  }, [theme, fontScale, dyslexicUi]);

  const value = useMemo(
    () => ({
      theme,
      fontScale,
      dyslexicUi,
      setTheme,
      toggleTheme: () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark')),
      setFontScale,
      setDyslexicUi,
    }),
    [theme, fontScale, dyslexicUi]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
