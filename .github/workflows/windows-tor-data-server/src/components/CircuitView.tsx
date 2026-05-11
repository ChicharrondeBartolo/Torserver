import { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { RefreshCw, Globe, Shield, ArrowRight, Lock, Zap, MapPin, Clock } from 'lucide-react';

export default function CircuitView() {
  const { config, refreshCircuit } = useApp();
  const [animating, setAnimating] = useState(false);
  const [dataPackets, setDataPackets] = useState<number[]>([]);

  const handleRefresh = () => {
    setAnimating(true);
    setTimeout(() => {
      refreshCircuit();
      setAnimating(false);
    }, 1500);
  };

  // Simulated data flow
  useEffect(() => {
    const interval = setInterval(() => {
      setDataPackets(prev => {
        const next = [...prev, Date.now()];
        return next.slice(-5);
      });
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const totalLatency = config.circuitNodes.reduce((a, n) => a + n.latency, 0);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Circuito Tor</h2>
          <p className="text-gray-500 text-sm mt-1">Visualización del circuito de enrutamiento anónimo</p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={animating}
          className="flex items-center gap-2 bg-purple-600 hover:bg-purple-500 disabled:bg-gray-700 text-white px-4 py-2 rounded-lg text-sm transition-all"
        >
          <RefreshCw className={`w-4 h-4 ${animating ? 'animate-spin' : ''}`} />
          Renovar circuito
        </button>
      </div>

      {/* Onion Address */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
        <div className="flex items-center gap-3 mb-3">
          <div className="p-2 bg-purple-600/20 rounded-lg">
            <Globe className="w-5 h-5 text-purple-400" />
          </div>
          <div>
            <div className="text-sm text-gray-400">Dirección Onion Service (v3)</div>
            <div className="text-green-400 font-mono text-sm break-all mt-1">{config.onionAddress}</div>
          </div>
        </div>
        <div className="flex items-center gap-4 text-xs text-gray-500 mt-3 pt-3 border-t border-gray-800">
          <span className="flex items-center gap-1"><Lock className="w-3 h-3" /> Cifrado extremo a extremo</span>
          <span className="flex items-center gap-1"><Zap className="w-3 h-3" /> Latencia total: {totalLatency}ms</span>
          <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> 3 saltos de red</span>
        </div>
      </div>

      {/* Circuit Visualization */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-white mb-6">Ruta del Circuito</h3>

        <div className="flex items-center justify-between gap-2 overflow-x-auto pb-4">
          {/* Your Computer */}
          <div className="flex flex-col items-center shrink-0">
            <div className="w-16 h-16 rounded-full bg-blue-600/20 border-2 border-blue-500 flex items-center justify-center">
              <span className="text-2xl">💻</span>
            </div>
            <span className="text-blue-400 text-xs font-medium mt-2">Tu PC</span>
            <span className="text-gray-600 text-xs">127.0.0.1</span>
          </div>

          {/* Arrow */}
          <div className="flex items-center gap-1 shrink-0">
            <div className="w-8 h-0.5 bg-gradient-to-r from-blue-500 to-purple-500" />
            <ArrowRight className="w-4 h-4 text-purple-500" />
          </div>

          {/* Tor Nodes */}
          {config.circuitNodes.map((node, index) => (
            <div key={node.id} className="flex items-center gap-2 shrink-0">
              <div className="flex flex-col items-center">
                <div className={`w-16 h-16 rounded-full border-2 flex items-center justify-center relative ${
                  index === 0 ? 'bg-green-600/20 border-green-500' :
                  index === 1 ? 'bg-yellow-600/20 border-yellow-500' :
                  'bg-red-600/20 border-red-500'
                }`}>
                  <span className="text-2xl">{node.flag}</span>
                  {/* Animated ring */}
                  <div className={`absolute inset-0 rounded-full border-2 animate-ping opacity-20 ${
                    index === 0 ? 'border-green-500' :
                    index === 1 ? 'border-yellow-500' :
                    'border-red-500'
                  }`} />
                </div>
                <span className={`text-xs font-medium mt-2 ${
                  index === 0 ? 'text-green-400' :
                  index === 1 ? 'text-yellow-400' :
                  'text-red-400'
                }`}>
                  {node.name}
                </span>
                <span className="text-gray-500 text-xs">{node.country}</span>
                <span className="text-gray-600 text-xs font-mono">{node.ip}</span>
                <span className={`text-xs mt-0.5 ${node.latency < 80 ? 'text-green-400' : node.latency < 120 ? 'text-yellow-400' : 'text-red-400'}`}>
                  {node.latency}ms
                </span>
              </div>

              {index < config.circuitNodes.length - 1 && (
                <div className="flex items-center gap-1 shrink-0">
                  <div className={`w-8 h-0.5 ${
                    index === 0 ? 'bg-gradient-to-r from-green-500 to-yellow-500' :
                    'bg-gradient-to-r from-yellow-500 to-red-500'
                  }`} />
                  <ArrowRight className={`w-4 h-4 ${index === 0 ? 'text-yellow-500' : 'text-red-500'}`} />
                </div>
              )}
            </div>
          ))}

          {/* Arrow to server */}
          <div className="flex items-center gap-1 shrink-0">
            <div className="w-8 h-0.5 bg-gradient-to-r from-red-500 to-purple-500" />
            <ArrowRight className="w-4 h-4 text-purple-500" />
          </div>

          {/* Hidden Service */}
          <div className="flex flex-col items-center shrink-0">
            <div className="w-16 h-16 rounded-full bg-purple-600/20 border-2 border-purple-500 flex items-center justify-center">
              <Shield className="w-7 h-7 text-purple-400" />
            </div>
            <span className="text-purple-400 text-xs font-medium mt-2">TorVault</span>
            <span className="text-gray-600 text-xs">.onion</span>
          </div>
        </div>
      </div>

      {/* Node Details */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {config.circuitNodes.map((node, index) => (
          <div key={node.id} className={`bg-gray-900 border rounded-xl p-5 ${
            index === 0 ? 'border-green-500/30' :
            index === 1 ? 'border-yellow-500/30' :
            'border-red-500/30'
          }`}>
            <div className="flex items-center gap-3 mb-4">
              <span className="text-2xl">{node.flag}</span>
              <div>
                <div className={`text-sm font-semibold ${
                  index === 0 ? 'text-green-400' :
                  index === 1 ? 'text-yellow-400' :
                  'text-red-400'
                }`}>
                  {node.name}
                </div>
                <div className="text-gray-500 text-xs">{node.country}</div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">IP</span>
                <span className="text-gray-300 font-mono">{node.ip}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Latencia</span>
                <span className={node.latency < 80 ? 'text-green-400' : node.latency < 120 ? 'text-yellow-400' : 'text-red-400'}>
                  {node.latency}ms
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Rol</span>
                <span className="text-gray-300">
                  {index === 0 ? 'Guard (entrada)' : index === 1 ? 'Middle (intermedio)' : 'Exit (salida)'}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Cifrado</span>
                <span className="text-gray-300">AES-256-GCM</span>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-gray-800">
              <div className="flex items-center gap-2">
                <MapPin className="w-3 h-3 text-gray-500" />
                <span className="text-xs text-gray-500">{node.country} - Nodo {index === 0 ? 'de entrada' : index === 1 ? 'intermedio' : 'de salida'}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Data Flow Simulation */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
        <h3 className="text-lg font-semibold text-white mb-4">Flujo de Datos en Tiempo Real</h3>
        <div className="space-y-2 font-mono text-xs max-h-40 overflow-y-auto">
          {dataPackets.map(ts => {
            const t = new Date(ts).toLocaleTimeString('es-ES');
            const size = Math.floor(Math.random() * 1024) + 64;
            const node = config.circuitNodes[Math.floor(Math.random() * 3)];
            return (
              <div key={ts} className="flex items-center gap-2 text-gray-400">
                <span className="text-gray-600">[{t}]</span>
                <span className="text-green-400">→</span>
                <span>{node.flag} {node.ip}</span>
                <span className="text-purple-400">{size}B</span>
                <span className="text-green-500">✓ encrypted</span>
              </div>
            );
          })}
          {dataPackets.length === 0 && (
            <div className="text-gray-600">Esperando tráfico...</div>
          )}
        </div>
      </div>
    </div>
  );
}
