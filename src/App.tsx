import { Pause, Play } from 'lucide-react';
import { OfficeCanvas } from './scene/OfficeCanvas';
import { useOfficeStore } from './store/useOfficeStore';
import { formatVirtualTime } from './simulation/scheduleEngine';

function ClockControl() {
  // Chỉ re-render khi qua phút ảo mới thay vì 60 lần/giây
  const displayMinutes = useOfficeStore((s) => Math.floor(s.virtualMinutes));
  const isPaused = useOfficeStore((s) => s.isPaused);
  const togglePause = useOfficeStore((s) => s.togglePause);

  return (
    <div className="pointer-events-auto flex items-center gap-2.5 rounded-2xl bg-white/85 px-4 py-2 shadow-sm backdrop-blur-md border border-[#C7F0DB]">
      <span className="text-sm font-bold tabular-nums text-[#5D4037]">
        🕒 {formatVirtualTime(displayMinutes)}
      </span>
      <button
        type="button"
        onClick={togglePause}
        className="flex items-center gap-1 rounded-xl bg-[#FFD6E0] hover:bg-[#F7B2C4] px-3 py-1 text-xs font-bold text-[#5D4037] transition-colors cursor-pointer"
      >
        {isPaused ? <Play size={13} /> : <Pause size={13} />}
        {isPaused ? 'Resume' : 'Pause'}
      </button>
    </div>
  );
}

export function App() {
  return (
    <main className="relative w-screen h-screen overflow-hidden select-none bg-[#FFF8F0]">
      <OfficeCanvas />

      <header className="fixed top-5 left-5 right-5 z-50 flex items-center justify-between pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-3 rounded-2xl bg-white/85 px-4 py-2.5 shadow-sm backdrop-blur-md border border-[#FFD6E0]">
          <span className="text-xl" aria-hidden="true">🧸</span>
          <div>
            <h1 className="text-sm font-bold tracking-tight text-[#5D4037]">
              Cozy Bear Office
            </h1>
            <p className="text-xs text-[#8D6E63]">
              Phase 2 • Auto Life Simulation
            </p>
          </div>
        </div>

        <ClockControl />
      </header>
    </main>
  );
}

export default App;