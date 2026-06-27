import React from 'react';
import { ShieldCheck, HardDrive, Wifi, WifiOff } from 'lucide-react';

export const Footer = () => {
  const [isOnline, setIsOnline] = React.useState(navigator.onLine);

  React.useEffect(() => {
    const pingOnline = () => setIsOnline(true);
    const pingOffline = () => setIsOnline(false);

    window.addEventListener('online', pingOnline);
    window.addEventListener('offline', pingOffline);

    return () => {
      window.removeEventListener('online', pingOnline);
      window.removeEventListener('offline', pingOffline);
    };
  }, []);

  return (
    <footer className="w-full glass-panel border-r-0 border-l-0 border-b-0 rounded-none mt-12 py-6 px-6 md:px-12 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-[var(--text-muted)]">
      <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
        <div className="flex items-center gap-1.5 text-[var(--accent-success)]">
          <ShieldCheck className="h-4.5 w-4.5" />
          <span>Privacy First: All journals stored on your local browser.</span>
        </div>
        <div className="hidden sm:block text-[var(--border)]">|</div>
        <div className="flex items-center gap-1.5">
          <HardDrive className="h-4 w-4" />
          <span>API Key never leaves your device.</span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <span>© {new Date().getFullYear()} ZenExam AI.</span>
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-opacity-10 bg-gray-500 text-[10px] uppercase font-bold tracking-wider">
          {isOnline ? (
            <>
              <Wifi className="h-3 w-3 text-[var(--accent-success)] animate-pulse" />
              <span className="text-[var(--text-secondary)]">Online</span>
            </>
          ) : (
            <>
              <WifiOff className="h-3 w-3 text-[var(--accent-danger)]" />
              <span className="text-[var(--accent-danger)]">Offline (PWA Mode)</span>
            </>
          )}
        </div>
      </div>
    </footer>
  );
};
