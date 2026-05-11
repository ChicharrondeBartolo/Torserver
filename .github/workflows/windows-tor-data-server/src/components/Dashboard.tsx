import { useApp } from '../context/AppContext';
import {
  Server, FileText, Shield, Globe, Clock, Activity,
  ArrowUpRight, ArrowDownRight, Database, Wifi
} from 'lucide-react';

function formatUptime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function Dashboard() {
  const { files, config, logs, uptime, storageUsed, storagePercent } = useApp();

  const stats = [
    {
      label: 'Archivos almacenados',
      value: files.length,
      icon: <FileText className="w-5 h-5" />,
      color: 'from-blue-600 to-blue-700',
      textColor: 'text-blue-400',
      change: `${files.filter(f => {
        const d = new Date(f.createdAt);
        const now = new Date();
        return d.toDateString() === now.toDateString();
      }).length} hoy`,
      up: true,
    },
    {
      label: 'Tiempo activo',
      value: formatUptime(uptime),
      icon: <Clock className="w-5 h-5" />,
      color: 'from-green-600 to-green-700',
      textColor: 'text-green-400',
      change: config.isOnline ? 'Online' : 'Offline',
      up: config.isOnline,
    },
    {
      label: 'Almacenamiento',
      value: storageUsed,
      icon: <Database className="w-5 h-5" />,
      color: 'from-purple-600 to-purple-700',
      textColor: 'text-purple-400',
      change: `${storagePercent.toFixed(1)}% usado`,
      up: true,
    },
    {
      label: 'Cifrado',
      value: 'AES-256',
      icon: <Shield className="w-5 h-5" />,
      color: 'from-amber-600 to-amber-700',
      textColor: 'text-amber-400',
      change: 'Activo',
      up: true,
    },
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Panel de Control</h2>
          <p className="text-gray-500 text-sm mt-1">Monitorea tu servidor personal TorVault</p>
        </div>
        <div className="flex items-center gap-2 bg-gray-800 rounded-lg px-4 py-2">
          <Wifi className={`w-4 h-4 ${config.isOnline ? 'text-green-400' : 'text-red-400'}`} />
          <span className={`text-sm font-medium ${config.isOnline ? 'text-green-400' : 'text-red-400'}`}>
            {config.isOnline ? 'Conectado' : 'Desconectado'}
          </span>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <div key={i} className="bg-gray-900 border border-gray-800 rounded-xl p-5 hover:border-gray-700 transition-all">
            <div className="flex items-center justify-between mb-3">
              <div className={`p-2 rounded-lg bg-gradient-to-br ${stat.color}`}>
                {stat.icon}
              </div>
              <span className={`text-xs font-medium flex items-center gap-1 ${stat.up ? 'text-green-400' : 'text-red-400'}`}>
                {stat.up ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                {stat.change}
              </span>
            </div>
            <div className="text-2xl font-bold text-white">{stat.value}</div>
            <div className="text-gray-500 text-sm mt-1">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Tor Connection Info & Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Connection Info */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <Globe className="w-5 h-5 text-purple-400" />
            <h3 className="text-lg font-semibold text-white">Conexión Tor</h3>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between py-2 border-b border-gray-800">
              <span className="text-gray-400 text-sm">Dirección .onion</span>
              <span className="text-green-400 text-xs font-mono bg-gray-800 px-2 py-1 rounded truncate max-w-48">
                {config.onionAddress.substring(0, 24)}...
              </span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-gray-800">
              <span className="text-gray-400 text-sm">Protocolo</span>
              <span className="text-white text-sm">Tor v3 (Onion Service)</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-gray-800">
              <span className="text-gray-400 text-sm">Nodos del circuito</span>
              <span className="text-white text-sm">{config.circuitNodes.length} nodos</span>
            </div>
            {config.circuitNodes.map((node) => (
              <div key={node.id} className="flex items-center justify-between py-2 border-b border-gray-800 last:border-0">
                <div className="flex items-center gap-2">
                  <span>{node.flag}</span>
                  <span className="text-gray-300 text-sm">{node.name}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-gray-500 text-xs font-mono">{node.ip}</span>
                  <span className={`text-xs ${node.latency < 80 ? 'text-green-400' : node.latency < 120 ? 'text-yellow-400' : 'text-red-400'}`}>
                    {node.latency}ms
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Activity Log */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <Activity className="w-5 h-5 text-green-400" />
            <h3 className="text-lg font-semibold text-white">Actividad Reciente</h3>
          </div>
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {logs.length === 0 ? (
              <p className="text-gray-600 text-sm text-center py-8">No hay actividad registrada</p>
            ) : (
              logs.slice(0, 10).map(log => (
                <div key={log.id} className="flex items-start gap-3 py-2 border-b border-gray-800 last:border-0">
                  <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                    log.type === 'success' ? 'bg-green-500' :
                    log.type === 'warning' ? 'bg-yellow-500' :
                    log.type === 'error' ? 'bg-red-500' : 'bg-blue-500'
                  }`} />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm text-white">{log.action}</div>
                    <div className="text-xs text-gray-500">{log.details}</div>
                  </div>
                  <div className="text-xs text-gray-600 shrink-0">
                    {new Date(log.timestamp).toLocaleTimeString('es-ES')}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Server Info Footer */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <Server className="w-5 h-5 text-blue-400" />
          <h3 className="text-lg font-semibold text-white">Información del Servidor</h3>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <div className="text-gray-500 text-xs mb-1">Nombre</div>
            <div className="text-white text-sm font-medium">{config.serverName}</div>
          </div>
          <div>
            <div className="text-gray-500 text-xs mb-1">Estado</div>
            <div className={`text-sm font-medium ${config.isOnline ? 'text-green-400' : 'text-red-400'}`}>
              {config.isOnline ? '● Online' : '● Offline'}
            </div>
          </div>
          <div>
            <div className="text-gray-500 text-xs mb-1">Iniciado</div>
            <div className="text-white text-sm font-medium">
              {new Date(config.startedAt).toLocaleString('es-ES')}
            </div>
          </div>
          <div>
            <div className="text-gray-500 text-xs mb-1">Archivos cifrados</div>
            <div className="text-white text-sm font-medium">{files.filter(f => f.encrypted).length} / {files.length}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
