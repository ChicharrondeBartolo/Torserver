import { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Terminal } from 'lucide-react';

interface TerminalLine {
  id: number;
  type: 'input' | 'output' | 'error' | 'system';
  text: string;
}

export default function TerminalView() {
  const { files, folders, config, addFile, deleteFile, addLog, uptime, refreshCircuit } = useApp();
  const [input, setInput] = useState('');
  const [lines, setLines] = useState<TerminalLine[]>([
    { id: 0, type: 'system', text: '╔══════════════════════════════════════════════════╗' },
    { id: 1, type: 'system', text: '║        TorVault Terminal v1.0.0                  ║' },
    { id: 2, type: 'system', text: '║        Servidor Personal Seguro                  ║' },
    { id: 3, type: 'system', text: '╚══════════════════════════════════════════════════╝' },
    { id: 4, type: 'output', text: '' },
    { id: 5, type: 'output', text: 'Escribe "help" para ver los comandos disponibles.' },
    { id: 6, type: 'output', text: '' },
  ]);
  const [nextId, setNextId] = useState(7);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo(0, scrollRef.current.scrollHeight);
  }, [lines]);

  const addLine = (type: TerminalLine['type'], text: string) => {
    setLines(prev => [...prev, { id: nextId, type, text }]);
    setNextId(prev => prev + 1);
  };

  const addLines = (newLines: { type: TerminalLine['type']; text: string }[]) => {
    setLines(prev => [
      ...prev,
      ...newLines.map((l, i) => ({ ...l, id: nextId + i })),
    ]);
    setNextId(prev => prev + newLines.length);
  };

  const formatUptime = (s: number) => {
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    return `${h}h ${m}m ${sec}s`;
  };

  const processCommand = (cmd: string) => {
    const parts = cmd.trim().split(/\s+/);
    const command = parts[0]?.toLowerCase();
    const args = parts.slice(1);

    addLine('input', `torvault@server:~$ ${cmd}`);

    switch (command) {
      case 'help':
        addLines([
          { type: 'output', text: '' },
          { type: 'system', text: '═══ Comandos Disponibles ═══' },
          { type: 'output', text: '  help              - Mostrar esta ayuda' },
          { type: 'output', text: '  ls                - Listar archivos' },
          { type: 'output', text: '  ls -l             - Listar archivos (detallado)' },
          { type: 'output', text: '  cat <nombre>      - Ver contenido de archivo' },
          { type: 'output', text: '  touch <nombre>    - Crear archivo vacío' },
          { type: 'output', text: '  rm <nombre>       - Eliminar archivo' },
          { type: 'output', text: '  find <texto>      - Buscar archivos' },
          { type: 'output', text: '  status            - Estado del servidor' },
          { type: 'output', text: '  circuit           - Info del circuito Tor' },
          { type: 'output', text: '  newcircuit        - Renovar circuito Tor' },
          { type: 'output', text: '  whoami            - Info de usuario' },
          { type: 'output', text: '  date              - Fecha y hora actual' },
          { type: 'output', text: '  uptime            - Tiempo activo' },
          { type: 'output', text: '  df                - Uso de almacenamiento' },
          { type: 'output', text: '  folders           - Listar carpetas' },
          { type: 'output', text: '  clear             - Limpiar terminal' },
          { type: 'output', text: '  echo <texto>      - Imprimir texto' },
          { type: 'output', text: '  neofetch          - Info del sistema' },
          { type: 'output', text: '' },
        ]);
        break;

      case 'ls':
        if (files.length === 0) {
          addLine('output', '  (sin archivos)');
        } else if (args[0] === '-l') {
          addLine('output', `total ${files.length}`);
          files.forEach(f => {
            const date = new Date(f.updatedAt).toLocaleDateString('es-ES');
            const size = String(f.size).padStart(8);
            const lock = f.encrypted ? '🔒' : '🔓';
            addLine('output', `${lock} ${size}B  ${date}  ${f.name}`);
          });
        } else {
          const names = files.map(f => f.name).join('  ');
          addLine('output', `  ${names}`);
        }
        break;

      case 'cat': {
        const fileName = args.join(' ');
        const file = files.find(f => f.name === fileName);
        if (!file) {
          addLine('error', `cat: ${fileName}: No existe el archivo`);
        } else {
          file.content.split('\n').forEach(line => addLine('output', line));
        }
        break;
      }

      case 'touch': {
        const name = args.join(' ');
        if (!name) {
          addLine('error', 'touch: falta el nombre del archivo');
        } else {
          addFile({
            name,
            type: 'text',
            content: '',
            size: 0,
            encrypted: true,
            tags: [],
            folder: 'documents',
          });
          addLine('output', `Archivo "${name}" creado correctamente`);
        }
        break;
      }

      case 'rm': {
        const name = args.join(' ');
        const file = files.find(f => f.name === name);
        if (!file) {
          addLine('error', `rm: ${name}: No existe el archivo`);
        } else {
          deleteFile(file.id);
          addLine('output', `Archivo "${name}" eliminado`);
        }
        break;
      }

      case 'find': {
        const query = args.join(' ').toLowerCase();
        const found = files.filter(f => f.name.toLowerCase().includes(query) || f.content.toLowerCase().includes(query));
        if (found.length === 0) {
          addLine('output', 'No se encontraron resultados');
        } else {
          found.forEach(f => addLine('output', `  📄 ${f.name}`));
        }
        break;
      }

      case 'status':
        addLines([
          { type: 'output', text: '' },
          { type: 'system', text: '═══ Estado del Servidor ═══' },
          { type: 'output', text: `  Nombre:     ${config.serverName}` },
          { type: 'output', text: `  Estado:     ${config.isOnline ? '🟢 Online' : '🔴 Offline'}` },
          { type: 'output', text: `  Uptime:     ${formatUptime(uptime)}` },
          { type: 'output', text: `  Archivos:   ${files.length}` },
          { type: 'output', text: `  Cifrados:   ${files.filter(f => f.encrypted).length}` },
          { type: 'output', text: `  Carpetas:   ${folders.length}` },
          { type: 'output', text: '' },
        ]);
        break;

      case 'circuit':
        addLines([
          { type: 'output', text: '' },
          { type: 'system', text: '═══ Circuito Tor ═══' },
          { type: 'output', text: `  Dirección: ${config.onionAddress}` },
          { type: 'output', text: '' },
          ...config.circuitNodes.map(n => ({
            type: 'output' as const,
            text: `  ${n.flag} ${n.name.padEnd(12)} ${n.ip.padEnd(16)} ${n.country.padEnd(14)} ${n.latency}ms`,
          })),
          { type: 'output', text: '' },
        ]);
        break;

      case 'newcircuit':
        refreshCircuit();
        addLine('output', '🔄 Circuito Tor renovado exitosamente');
        break;

      case 'whoami':
        addLine('output', 'admin@torvault-server');
        break;

      case 'date':
        addLine('output', new Date().toLocaleString('es-ES', { dateStyle: 'full', timeStyle: 'long' }));
        break;

      case 'uptime':
        addLine('output', `Servidor activo desde hace ${formatUptime(uptime)}`);
        break;

      case 'df':
        addLines([
          { type: 'output', text: 'Filesystem    Size  Used  Avail  Use%' },
          { type: 'output', text: `torvault      5MB   ${Math.round((files.reduce((a, f) => a + f.size, 0)) / 1024)}KB   ~5MB   ${((files.reduce((a, f) => a + f.size, 0)) / (5 * 1024 * 1024) * 100).toFixed(1)}%` },
        ]);
        break;

      case 'folders':
        folders.forEach(f => addLine('output', `  ${f.icon} ${f.name}`));
        break;

      case 'clear':
        setLines([]);
        break;

      case 'echo':
        addLine('output', args.join(' '));
        break;

      case 'neofetch':
        addLines([
          { type: 'output', text: '' },
          { type: 'system', text: '    ████████████         admin@torvault-server' },
          { type: 'system', text: '  ██            ██       ─────────────────────────' },
          { type: 'system', text: ' ██  ██████████  ██      OS:      TorVault OS v1.0' },
          { type: 'system', text: ' ██  ██      ██  ██      Kernel:  torvault-core 1.0.0' },
          { type: 'system', text: ' ██  ██  ██  ██  ██      Uptime:  ' + formatUptime(uptime) },
          { type: 'system', text: ' ██  ██      ██  ██      Shell:   tvsh 1.0' },
          { type: 'system', text: ' ██  ██████████  ██      Files:   ' + files.length },
          { type: 'system', text: '  ██            ██       Cipher:  AES-256-CBC' },
          { type: 'system', text: '    ████████████         Network: Tor v3' },
          { type: 'output', text: '' },
        ]);
        break;

      case '':
        break;

      default:
        addLine('error', `${command}: comando no encontrado. Escribe "help" para ver la ayuda.`);
        addLog('Terminal', `Comando no reconocido: ${command}`, 'warning');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    processCommand(input);
    setInput('');
  };

  return (
    <div className="flex flex-col h-screen" onClick={() => inputRef.current?.focus()}>
      {/* Header */}
      <div className="bg-gray-900 border-b border-gray-800 px-4 py-3 flex items-center gap-3">
        <div className="flex gap-1.5">
          <div className="w-3 h-3 rounded-full bg-red-500" />
          <div className="w-3 h-3 rounded-full bg-yellow-500" />
          <div className="w-3 h-3 rounded-full bg-green-500" />
        </div>
        <div className="flex items-center gap-2 text-gray-400 text-sm">
          <Terminal className="w-4 h-4" />
          <span>TorVault Terminal — admin@torvault-server</span>
        </div>
      </div>

      {/* Terminal output */}
      <div
        ref={scrollRef}
        className="flex-1 bg-gray-950 p-4 overflow-y-auto font-mono text-sm"
      >
        {lines.map(line => (
          <div
            key={line.id}
            className={`leading-6 whitespace-pre-wrap ${
              line.type === 'input' ? 'text-green-400' :
              line.type === 'error' ? 'text-red-400' :
              line.type === 'system' ? 'text-purple-400' :
              'text-gray-300'
            }`}
          >
            {line.text}
          </div>
        ))}

        {/* Input line */}
        <form onSubmit={handleSubmit} className="flex items-center gap-0 leading-6">
          <span className="text-green-400 whitespace-pre">torvault@server:~$ </span>
          <input
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            className="flex-1 bg-transparent text-gray-200 focus:outline-none font-mono text-sm"
            autoFocus
            spellCheck={false}
          />
        </form>
      </div>
    </div>
  );
}
