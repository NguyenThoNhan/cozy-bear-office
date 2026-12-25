import { Maximize2, Pause, Play } from 'lucide-react';
import { useOfficeStore, type SimulationSpeed } from '../store/useOfficeStore';

const SPEED_OPTIONS: SimulationSpeed[] = [1, 30, 120];

export function SceneControls() {
  const isPaused = useOfficeStore((s) => s.isPaused);
  const speed = useOfficeStore((s) => s.speed);
  const togglePause = useOfficeStore((s) => s.togglePause);
  const setSpeed = useOfficeStore((s) => s.setSpeed);

  const toggleFullscreen = async () => {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen?.();
    } else {
      await document.exitFullscreen?.();
    }
  };

  return (
    <div className="fixed left-1/2 top-[82px] z-40 -translate-x-1/2">
      <div className="cozy-glass flex items-center gap-1 rounded-2xl border border-white/80 p-1.5 shadow-[0_10px_30px_-16px_rgba(91,64,53,.35)]">
        <button
          type="button"
          onClick={togglePause}
          className={`cozy-btn flex h-8 w-8 items-center justify-center rounded-xl ${
            isPaused
              ? 'bg-[#FFE1A8] text-[#7C5518]'
              : 'bg-[#FFF0F4] text-[#A85470]'
          }`}
          title={isPaused ? 'Tiếp tục mô phỏng' : 'Tạm dừng mô phỏng'}
          aria-label={isPaused ? 'Tiếp tục mô phỏng' : 'Tạm dừng mô phỏng'}
        >
          {isPaused ? <Play size={14} fill="currentColor" /> : <Pause size={14} fill="currentColor" />}
        </button>

        <span className="mx-0.5 h-5 w-px bg-[#E8DAD0]" />

        <div className="flex items-center gap-0.5" aria-label="Tốc độ mô phỏng">
          {SPEED_OPTIONS.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setSpeed(option)}
              className={`cozy-btn h-8 min-w-8 rounded-xl px-2 text-[10px] font-extrabold ${
                speed === option
                  ? 'bg-[#FFD6E0] text-[#69414A]'
                  : 'text-[#8E6E62] hover:bg-[#FFF5EE]'
              }`}
              aria-pressed={speed === option}
            >
              {option}x
            </button>
          ))}
        </div>

        <span className="mx-0.5 h-5 w-px bg-[#E8DAD0]" />

        <button
          type="button"
          onClick={toggleFullscreen}
          className="cozy-btn flex h-8 w-8 items-center justify-center rounded-xl text-[#8E6E62] hover:bg-[#FFF5EE]"
          title="Toàn màn hình"
          aria-label="Toàn màn hình"
        >
          <Maximize2 size={14} />
        </button>
      </div>
    </div>
  );
}
