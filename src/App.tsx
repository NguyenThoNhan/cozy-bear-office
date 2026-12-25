import { useEffect } from 'react';
import { Eye } from 'lucide-react';
import { OfficeCanvas } from './scene/OfficeCanvas';
import { TopBar } from './components/TopBar';
import { AgentInspector } from './components/AgentInspector';
import { TaskInputBar } from './components/TaskInputBar';
import { ResultDrawer } from './components/ResultDrawer';
import { SettingsModal } from './components/SettingsModal';
import { OfficeDirectory } from './components/OfficeDirectory';
import { SceneControls } from './components/SceneControls';
import { useTaskStore } from './store/useTaskStore';

export function App() {
  const isUiHidden = useTaskStore((s) => s.isUiHidden);
  const toggleUiHidden = useTaskStore((s) => s.toggleUiHidden);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (!isTyping && (e.key === 'h' || e.key === 'H')) {
        useTaskStore.getState().toggleUiHidden();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      useTaskStore.getState().stopTask();
    };
  }, []);

  return (
    <main className="relative w-screen h-screen overflow-hidden select-none bg-[#FFF6EC]">
      <OfficeCanvas />

      {isUiHidden ? (
        <button
          type="button"
          onClick={toggleUiHidden}
          className="cozy-btn cozy-glass fixed top-4 right-4 z-50 flex items-center gap-1.5 rounded-full border border-[#FFD6E0] px-3.5 py-2 text-xs font-bold text-[#5A3D33] cursor-pointer"
        >
          <Eye size={14} />
          Hiện giao diện (H)
        </button>
      ) : (
        <>
          <TopBar />
          <AgentInspector />
          <TaskInputBar />
          <ResultDrawer />
          <SettingsModal />
          <SceneControls />
          <OfficeDirectory />
        </>
      )}
    </main>
  );
}

export default App;
