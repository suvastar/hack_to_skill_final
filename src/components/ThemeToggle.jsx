import React, { useContext } from 'react';
import { Sun, Moon } from 'lucide-react';
import { AppContext } from '../context/AppContext';

export const ThemeToggle = () => {
  const { theme, setTheme } = useContext(AppContext);

  return (
    <button
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      className="p-2.5 rounded-full border border-[var(--border)] bg-opacity-20 bg-gray-500 hover:bg-opacity-35 transition duration-150 flex items-center justify-center text-[var(--text-primary)] cursor-pointer"
      title="Toggle Light/Dark Theme"
      aria-label="Toggle Theme"
    >
      {theme === 'dark' ? (
        <Sun className="h-5 w-5 text-amber-400 hover:rotate-45 transition duration-300" />
      ) : (
        <Moon className="h-5 w-5 text-indigo-700 hover:-rotate-12 transition duration-300" />
      )}
    </button>
  );
};
