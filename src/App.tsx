import { useEffect } from 'react';
import { OfficeCanvas } from './scene/OfficeCanvas';
import { TopBar } from './components/TopBar';
import { AgentInspector } from './components/AgentInspector';
import { TaskInputBar } from './components/TaskInputBar';
import { ResultDrawer } from './components/ResultDrawer';
import { useTaskStore } from './store/useTaskStore';

export function App() {
  useEffect(() => {
    return () => {
      useTaskStore.getState().stopTask();
    };
  }, []);

  return (
    <main className="relative w-screen h-screen overflow-hidden select-none bg-[#FFF8F0]">
      <OfficeCanvas />

      <TopBar />
      <AgentInspector />
      <TaskInputBar />
      <ResultDrawer />
    </main>
  );
}

export default App;