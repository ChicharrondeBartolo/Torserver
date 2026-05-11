import { useApp } from '../context/AppContext';
import {
  LayoutDashboard, FolderOpen, FileText, Terminal,
  Settings, Globe, LogOut, Shield, Power, HardDrive
} from 'lucide-react';
import type { View } from '../types';

const NAV_ITEMS: { view: View; label: string; icon: React.ReactNode }[] = [
  { view: 'dashboard', label: 'Panel de Control', icon: <LayoutDashboard className="w-5 h-5" /> },
  { view: 'files', label: 'Archivos', icon: <FolderOpen className="w-5 h-5" /> },
  { view: 'editor', label: 'Editor', icon: <FileText className="w-5 h-5" /> },
  { view: 'terminal', label: 'Terminal', icon: <Terminal className="w-5 h-5" /> },
  { view: 'circuit', label: 'Circuito Tor', icon: <Globe className="w-5 h-5" /> },
  { view: 'settings', label: 'Configuración', icon: <Settings className="w-5 h-5" /> },
];

export default function Sidebar() {
  const { view, setView, config, toggleServer, logout, storageUsed, storagePercent } = useApp();

  return (
    <aside className="w-64 bg-gray-900 border-r border-gray-800 flex flex-col h-screen sticky top-0">
      {/* Logo */}
      <div className="p-4 border-b border-gray-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-600 to-green-500 flex items-center justify-center shrink-0">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <div className="min-w-0">
            <h1 className="text-white font-bold text-lg leading-tight">TorVault</h1>
            <p className="text-gray-500 text-xs truncate">{config.onionAddress.substring(0, 20)}...</p>
          </div>
        </div>
      </div>

      {/* Server status */}
      <div className="p-4 border-b border-gray-800">
        <button
          onClick={toggleServer}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
            config.isOnline
              ? 'bg-green-500/10 text-green-400 hover:bg-green-500/20'
              : 'bg-red-500/10 text-red-400 hover:bg-red-500/20'
          }`}
        >
          <Power className="w-4 h-4" />
          <span>{config.isOnline ? 'Servidor Online' : 'Servidor Offline'}</span>
          <div className={`w-2 h-2 rounded-full ml-auto ${config.isOnline ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map(item => (
          <button
            key={item.view}
            onClick={() => setView(item.view)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
              view === item.view
                ? 'bg-purple-600/20 text-purple-400 border border-purple-500/30'
                : 'text-gray-400 hover:bg-gray-800 hover:text-white border border-transparent'
            }`}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      {/* Storage */}
      <div className="p-4 border-t border-gray-800">
        <div className="flex items-center gap-2 text-gray-400 text-xs mb-2">
          <HardDrive className="w-3.5 h-3.5" />
          <span>Almacenamiento: {storageUsed}</span>
        </div>
        <div className="bg-gray-800 rounded-full h-1.5 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-purple-600 to-green-500 transition-all"
            style={{ width: `${Math.max(storagePercent, 2)}%` }}
          />
        </div>
      </div>

      {/* Logout */}
      <div className="p-3 border-t border-gray-800">
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-all"
        >
          <LogOut className="w-5 h-5" />
          <span>Cerrar sesión</span>
        </button>
      </div>
    </aside>
  );
}
