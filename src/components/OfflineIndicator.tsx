import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/usePWAInstall';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 left-5 z-40 max-w-xs sm:max-w-sm flex items-start gap-2.5 rounded-xl bg-amber-50 border border-amber-300 px-3.5 py-2.5 text-xs text-amber-950 shadow-md"
    >
      <WifiOff className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
      <div>
        <div className="font-semibold">Offline Study Mode</div>
        <div className="text-amber-800 mt-0.5">
          Curriculum modules, flashcards, quizzes, and capstone steps work offline. Connect to the internet to ask Recruiter Tutor AI.
        </div>
      </div>
    </div>
  );
}
