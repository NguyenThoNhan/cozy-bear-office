import { OfficeCanvas } from './scene/OfficeCanvas';

export function App() {
  return (
    <main className="relative w-screen h-screen overflow-hidden select-none">
      <OfficeCanvas />

      {/* Thanh tiêu đề tạm cho Giai đoạn 1 */}
      <header className="pointer-events-none fixed top-5 left-5 flex items-center gap-3 rounded-2xl bg-white/80 px-4 py-2.5 shadow-sm backdrop-blur-md border border-[#FFD6E0]">
        <span className="text-xl" aria-hidden="true">🧸</span>
        <div>
          <h1 className="text-sm font-bold tracking-tight text-[#5D4037]">
            Cozy Bear Office
          </h1>
          <p className="text-xs text-[#8D6E63]">
            Phase 1 • Pastel 3D Isometric Space
          </p>
        </div>
      </header>
    </main>
  );
}

export default App;