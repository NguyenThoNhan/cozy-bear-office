import { useEffect } from 'react';
import { AGENT_LIST } from './config/agents';
import { pickAmbientChatter } from './simulation/scheduleEngine';
import { useOfficeStore } from './store/useOfficeStore';
import { useTaskStore } from './store/useTaskStore';
import { OfficeCanvas } from './scene/OfficeCanvas';
import { TopBar } from './components/TopBar';
import { AgentInspector } from './components/AgentInspector';
import { TaskInputBar } from './components/TaskInputBar';
import { ResultDrawer } from './components/ResultDrawer';
import { SettingsModal } from './components/SettingsModal';

export function App() {
  useEffect(() => {
    const intervalId = window.setInterval(() => {
      const office = useOfficeStore.getState();
      const task = useTaskStore.getState();

      if (office.isPaused || !office.autoLifeEnabled || task.status === 'running') {
        return;
      }

      const randomProfile =
        AGENT_LIST[Math.floor(Math.random() * AGENT_LIST.length)];
      const runtimeAgent = office.agents[randomProfile.id];
      if (!runtimeAgent) return;

      const text = pickAmbientChatter(randomProfile.id, runtimeAgent.activity);
      task.showAmbientBubble(randomProfile.id, text, 3800);
    }, 8500);

    return () => {
      window.clearInterval(intervalId);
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
      <SettingsModal />
    </main>
  );
}

export default App;