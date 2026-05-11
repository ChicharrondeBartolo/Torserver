import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Shield, Eye, EyeOff, Lock, Server } from 'lucide-react';

export default function LoginScreen() {
  const { login } = useApp();
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [connecting, setConnecting] = useState(true);
  const [connectStep, setConnectStep] = useState(0);

  const steps = [
    'Estableciendo conexión segura...',
    'Negociando protocolo de cifrado...',
    'Construyendo circuito Tor...',
    'Conectando al nodo Guard...',
    'Enrutando a través de nodo Middle...',
    'Estableciendo conexión con nodo Exit...',
    'Circuito establecido ✓',
    'Conexión segura establecida ✓',
  ];

  useEffect(() => {
    if (connecting) {
      const timer = setInterval(() => {
        setConnectStep(prev => {
          if (prev >= steps.length - 1) {
            clearInterval(timer);
            setTimeout(() => setConnecting(false), 500);
            return prev;
          }
          return prev + 1;
        });
      }, 400);
      return () => clearInterval(timer);
    }
  }, [connecting]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!login(password)) {
      setError('Contraseña incorrecta. Intente de nuevo.');
      setPassword('');
    }
  };

  if (connecting) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="flex flex-col items-center mb-8">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-600 to-green-500 flex items-center justify-center mb-4 animate-pulse">
              <Shield className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white mb-1">TorVault</h1>
            <p className="text-gray-500 text-sm">Servidor Personal Seguro</p>
          </div>

          <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
            <div className="font-mono text-sm space-y-1">
              {steps.slice(0, connectStep + 1).map((step, i) => (
                <div
                  key={i}
                  className={`flex items-center gap-2 ${
                    i === connectStep && connectStep < steps.length - 1
                      ? 'text-yellow-400'
                      : i <= connectStep
                      ? 'text-green-400'
                      : 'text-gray-600'
                  }`}
                >
                  <span className="text-gray-600">[{String(i + 1).padStart(2, '0')}]</span>
                  <span>{step}</span>
                </div>
              ))}
            </div>

            <div className="mt-4 bg-gray-800 rounded-full h-2 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-purple-600 to-green-500 transition-all duration-300"
                style={{ width: `${((connectStep + 1) / steps.length) * 100}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center mb-8">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-600 to-green-500 flex items-center justify-center mb-4">
            <Shield className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-1">TorVault</h1>
          <p className="text-gray-400 text-sm">Servidor Personal Seguro</p>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
          <div className="flex items-center gap-2 mb-6 pb-4 border-b border-gray-800">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            <span className="text-green-400 text-xs font-mono">Conexión cifrada establecida</span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                <Lock className="w-4 h-4 inline mr-1" />
                Contraseña de acceso
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => { setPassword(e.target.value); setError(''); }}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 pr-12 font-mono"
                  placeholder="Introduce la contraseña..."
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-2 text-red-400 text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-500 hover:to-purple-600 text-white py-3 rounded-lg font-medium transition-all flex items-center justify-center gap-2"
            >
              <Server className="w-4 h-4" />
              Acceder al servidor
            </button>
          </form>

          <p className="text-gray-600 text-xs text-center mt-4">
            Contraseña por defecto: admin
          </p>
        </div>

        <div className="text-center mt-6 text-gray-600 text-xs">
          Cifrado AES-256 · Enrutamiento Tor · Almacenamiento local seguro
        </div>
      </div>
    </div>
  );
}
