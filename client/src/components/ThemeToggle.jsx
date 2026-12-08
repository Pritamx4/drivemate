import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../context/useTheme';
import './ThemeToggle.css';

export default function ThemeToggle({ showLabel = false, className = '' }) {
  const { resolvedTheme, toggleTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';
  const nextLabel = isDark ? 'Switch to light theme' : 'Switch to dark theme';

  return (
    <button
      type="button"
      className={`theme-toggle-btn ${showLabel ? 'with-label' : ''} ${className}`.trim()}
      onClick={toggleTheme}
      aria-label={nextLabel}
      title={nextLabel}
    >
      <span className="theme-toggle-icon" aria-hidden="true">
        {isDark ? <Sun size={18} strokeWidth={1.9} /> : <Moon size={18} strokeWidth={1.9} />}
      </span>
      {showLabel && (
        <span className="theme-toggle-text">
          {isDark ? 'Light Mode' : 'Dark Mode'}
        </span>
      )}
    </button>
  );
}
