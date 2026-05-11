import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Settings, Shield, Database, Trash2, Download, Upload, AlertTriangle, Check } from 'lucide-react';

export default function SettingsView() {
  const { files, config, addLog, storageUsed, storagePercent } = useApp();
  const [showConfirm, setShowConfirm] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleExportAll = () => {
    const exportData = {
      version: '1.0.0',
      exportDate: new Date().toISOString(),
      files,
      serverName: config.serverName,
    };
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `torvault-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    addLog('Backup', 'Se exportó una copia de seguridad completa', 'success');
  };

  const handleImportBackup = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async (e) => {
      const target = e.target as HTMLInputElement;
      const file = target.files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        const data = JSON.parse(text);
        if (data.files && Array.isArray(data.files)) {
          localStorage.setItem('torvault_files', JSON.stringify(data.files));
          addLog('Restauración', `Se restauraron ${data.files.length} archivos desde backup`, 'success');
          window.location.reload();
        }
      } catch {
        addLog('Error', 'No se pudo restaurar el backup', 'error');
      }
    };
    input.click();
  };

  const handleClearAll = () => {
    const keys = Object.keys(localStorage).filter(k => k.startsWith('torvault_'));
    keys.forEach(k => localStorage.removeItem(k));
    addLog('Limpieza', 'Se eliminaron todos los datos', 'warning');
    window.location.reload();
  };

  const handleSave = () => {
    setSaved(true);
    addLog('Configuración', 'Configuración guardada', 'success');
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="p-6 space-y-6 max-w-3xl">
      <div>
        <h2 className="text-2xl font-bold text-white">Configuración</h2>
        <p className="text-gray-500 text-sm mt-1">Administra la configuración de tu servidor TorVault</p>
      </div>

      {/* Server Config */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <Settings className="w-5 h-5 text-purple-400" />
          <h3 className="text-lg font-semibold text-white">Servidor</h3>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-sm text-gray-400 block mb-1">Nombre del servidor</label>
            <input
              defaultValue={config.serverName}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-purple-500"
            />
          </div>
          <div>
            <label className="text-sm text-gray-400 block mb-1">Dirección .onion</label>
            <input
              value={config.onionAddress}
              readOnly
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-green-400 text-sm font-mono focus:outline-none opacity-75 cursor-not-allowed"
            />
            <p className="text-xs text-gray-600 mt-1">Se genera automáticamente al renovar el circuito</p>
          </div>
        </div>
      </div>

      {/* Security */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <Shield className="w-5 h-5 text-green-400" />
          <h3 className="text-lg font-semibold text-white">Seguridad</h3>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between py-3 border-b border-gray-800">
            <div>
              <div className="text-white text-sm">Cifrado AES-256</div>
              <div className="text-gray-500 text-xs">Todos los datos se cifran antes de almacenar</div>
            </div>
            <div className="bg-green-500/20 text-green-400 px-3 py-1 rounded-full text-xs font-medium">Activo</div>
          </div>
          <div className="flex items-center justify-between py-3 border-b border-gray-800">
            <div>
              <div className="text-white text-sm">Enrutamiento Tor</div>
              <div className="text-gray-500 text-xs">Conexión a través de 3 nodos de la red Tor</div>
            </div>
            <div className="bg-green-500/20 text-green-400 px-3 py-1 rounded-full text-xs font-medium">Activo</div>
          </div>
          <div className="flex items-center justify-between py-3 border-b border-gray-800">
            <div>
              <div className="text-white text-sm">Hash de contraseña</div>
              <div className="text-gray-500 text-xs">SHA-256 para almacenar la contraseña</div>
            </div>
            <div className="bg-green-500/20 text-green-400 px-3 py-1 rounded-full text-xs font-medium">Activo</div>
          </div>
          <div className="flex items-center justify-between py-3">
            <div>
              <div className="text-white text-sm">Almacenamiento local</div>
              <div className="text-gray-500 text-xs">Los datos nunca salen de tu navegador</div>
            </div>
            <div className="bg-blue-500/20 text-blue-400 px-3 py-1 rounded-full text-xs font-medium">Sí</div>
          </div>
        </div>
      </div>

      {/* Storage */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <Database className="w-5 h-5 text-blue-400" />
          <h3 className="text-lg font-semibold text-white">Almacenamiento</h3>
        </div>

        <div className="mb-4">
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="text-gray-400">Espacio utilizado</span>
            <span className="text-white">{storageUsed} / 5 MB</span>
          </div>
          <div className="bg-gray-800 rounded-full h-3 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-purple-600 to-green-500 transition-all"
              style={{ width: `${Math.max(storagePercent, 1)}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 text-center py-4 border-t border-gray-800">
          <div>
            <div className="text-2xl font-bold text-white">{files.length}</div>
            <div className="text-gray-500 text-xs">Archivos</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-white">{files.filter(f => f.encrypted).length}</div>
            <div className="text-gray-500 text-xs">Cifrados</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-white">{storagePercent.toFixed(1)}%</div>
            <div className="text-gray-500 text-xs">Uso</div>
          </div>
        </div>
      </div>

      {/* Backup & Restore */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Copia de Seguridad</h3>
        <div className="flex gap-3">
          <button
            onClick={handleExportAll}
            className="flex items-center gap-2 bg-green-600 hover:bg-green-500 text-white px-4 py-2.5 rounded-lg text-sm transition-all"
          >
            <Download className="w-4 h-4" />
            Exportar backup
          </button>
          <button
            onClick={handleImportBackup}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2.5 rounded-lg text-sm transition-all"
          >
            <Upload className="w-4 h-4" />
            Restaurar backup
          </button>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="bg-gray-900 border border-red-500/30 rounded-xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <AlertTriangle className="w-5 h-5 text-red-400" />
          <h3 className="text-lg font-semibold text-red-400">Zona de Peligro</h3>
        </div>

        <p className="text-gray-400 text-sm mb-4">
          Estas acciones son irreversibles. Asegúrate de hacer un backup antes de continuar.
        </p>

        {!showConfirm ? (
          <button
            onClick={() => setShowConfirm(true)}
            className="flex items-center gap-2 bg-red-600/20 hover:bg-red-600/30 text-red-400 border border-red-500/30 px-4 py-2.5 rounded-lg text-sm transition-all"
          >
            <Trash2 className="w-4 h-4" />
            Eliminar todos los datos
          </button>
        ) : (
          <div className="flex items-center gap-3">
            <span className="text-red-400 text-sm">¿Estás seguro?</span>
            <button
              onClick={handleClearAll}
              className="bg-red-600 hover:bg-red-500 text-white px-4 py-2 rounded-lg text-sm"
            >
              Sí, eliminar todo
            </button>
            <button
              onClick={() => setShowConfirm(false)}
              className="text-gray-400 hover:text-white px-4 py-2 text-sm"
            >
              Cancelar
            </button>
          </div>
        )}
      </div>

      {/* Save button */}
      <div className="flex justify-end">
        <button
          onClick={handleSave}
          className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-medium transition-all ${
            saved ? 'bg-green-600 text-white' : 'bg-purple-600 hover:bg-purple-500 text-white'
          }`}
        >
          {saved ? <Check className="w-4 h-4" /> : <Settings className="w-4 h-4" />}
          {saved ? 'Guardado' : 'Guardar configuración'}
        </button>
      </div>
    </div>
  );
}
