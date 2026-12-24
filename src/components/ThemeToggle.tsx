import { useTheme } from '../theme/useTheme';

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const next = theme === 'light' ? 'dark' : 'light';

  return (
    <button type="button" onClick={toggleTheme} aria-label={`Switch to ${next} theme`}>
      {theme === 'light' ? '🌙' : '☀️'}
    </button>
  );
}
