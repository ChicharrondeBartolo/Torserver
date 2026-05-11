import { AppProvider, useApp } from './context/AppContext';
import LoginScreen from './components/LoginScreen';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import FilesView from './components/FilesView';
import EditorView from './components/EditorView';
import TerminalView from './components/TerminalView';
import CircuitView from './components/CircuitView';
import SettingsView from './components/SettingsView';

function MainApp() {
  const { isAuthenticated, view } = useApp();

  if (!isAuthenticated) {
    return <LoginScreen />;
  }

  const renderView = () => {
    switch (view) {
      case 'dashboard': return <Dashboard />;
      case 'files': return <FilesView />;
      case 'editor': return <EditorView />;
      case 'terminal': return <TerminalView />;
      case 'circuit': return <CircuitView />;
      case 'settings': return <SettingsView />;
      default: return <Dashboard />;
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-950 text-white">
      <Sidebar />
      <main className="flex-1 overflow-y-auto min-h-screen">
        {renderView()}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <MainApp />
    </AppProvider>
  );
}
