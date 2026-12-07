import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { useClassroomStore } from './store/useClassroomStore';
import { useSpeechRecognition } from './hooks/useSpeechRecognition';
import { AppHeader } from './components/layout/AppHeader';
import { LeftSidebar } from './components/layout/LeftSidebar';
import { RightAIPanel } from './components/layout/RightAIPanel';
import { BottomToolbar } from './components/layout/BottomToolbar';
import { SmartBlackboard } from './components/blackboard/SmartBlackboard';
import { ProjectorView } from './pages/ProjectorView';
import { LecturesPage } from './pages/LecturesPage';
import { SubjectsPage } from './pages/SubjectsPage';
import { TeachingMaterialsPage } from './pages/TeachingMaterialsPage';
import { HistoryPage } from './pages/HistoryPage';
import { SettingsPage } from './pages/SettingsPage';
import { LectureSummaryModal } from './components/summary/LectureSummaryModal';

function TeacherWorkspace() {
  const { activeNavTab, initProjectorSync } = useClassroomStore();
  const { mediaStream, simulateSpokenPhrase, toggleListening } = useSpeechRecognition();

  useEffect(() => {
    initProjectorSync();
  }, [initProjectorSync]);

  const renderActiveTab = () => {
    switch (activeNavTab) {
      case 'blackboard':
        return <SmartBlackboard isStudentView={false} />;
      case 'lectures':
        return <LecturesPage />;
      case 'subjects':
        return <SubjectsPage />;
      case 'materials':
        return <TeachingMaterialsPage />;
      case 'history':
        return <HistoryPage />;
      case 'settings':
        return <SettingsPage />;
      case 'projector':
        return <ProjectorView />;
      default:
        return <SmartBlackboard isStudentView={false} />;
    }
  };

  return (
    <div className="flex flex-col w-screen h-screen bg-[#0b0f19] text-slate-100 overflow-hidden font-sans select-none">
      {/* Top Application Header */}
      <AppHeader mediaStream={mediaStream} onToggleListening={toggleListening} />

      {/* Main Workspace Body */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Left Collapsible Sidebar */}
        <LeftSidebar />

        {/* Central Dynamic Teaching Workspace (Smart Blackboard or Nav Page) */}
        <main className="flex-1 flex flex-col h-full overflow-hidden relative">
          {renderActiveTab()}
        </main>

        {/* Right Collapsible AI Assistant Panel */}
        <RightAIPanel />
      </div>

      {/* Bottom Control Toolbar */}
      <BottomToolbar
        onSimulateSpeech={simulateSpokenPhrase}
        onToggleListening={toggleListening}
      />

      {/* Interactive Lecture Summary & Revision Modal */}
      <LectureSummaryModal />
    </div>
  );
}

// Router switcher to support both direct URL `/projector` and query `?view=projector`
function AppRoutes() {
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const isProjectorView =
    location.pathname === '/projector' ||
    location.pathname === '/student' ||
    searchParams.get('view') === 'projector';

  if (isProjectorView) {
    return <ProjectorView />;
  }

  return (
    <Routes>
      <Route path="/projector" element={<ProjectorView />} />
      <Route path="/student" element={<ProjectorView />} />
      <Route path="*" element={<TeacherWorkspace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
