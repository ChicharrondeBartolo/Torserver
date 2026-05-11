import { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Save, FileText, ArrowLeft, Lock, Clock, Tag } from 'lucide-react';

export default function EditorView() {
  const { selectedFile, updateFile, setView, files, selectFile } = useApp();
  const [content, setContent] = useState('');
  const [name, setName] = useState('');
  const [saved, setSaved] = useState(true);

  useEffect(() => {
    if (selectedFile) {
      setContent(selectedFile.content);
      setName(selectedFile.name);
      setSaved(true);
    }
  }, [selectedFile]);

  const handleSave = () => {
    if (!selectedFile) return;
    updateFile(selectedFile.id, {
      content,
      name,
      size: new Blob([content]).size,
    });
    setSaved(true);
  };

  const handleContentChange = (val: string) => {
    setContent(val);
    setSaved(false);
  };

  if (!selectedFile) {
    return (
      <div className="p-6">
        <h2 className="text-2xl font-bold text-white mb-2">Editor</h2>
        <p className="text-gray-500 text-sm mb-6">Selecciona un archivo para editarlo</p>

        {files.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-600">
            <FileText className="w-16 h-16 mb-4" />
            <p className="text-lg font-medium">No hay archivos</p>
            <p className="text-sm mt-1">Ve a la sección de archivos para crear uno</p>
            <button
              onClick={() => setView('files')}
              className="mt-4 px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-sm"
            >
              Ir a Archivos
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {files.map(file => (
              <button
                key={file.id}
                onClick={() => selectFile(file)}
                className="bg-gray-900 border border-gray-800 rounded-lg p-4 hover:border-purple-500/50 transition-all text-left"
              >
                <div className="flex items-center gap-3">
                  <FileText className="w-5 h-5 text-purple-400" />
                  <div className="min-w-0">
                    <div className="text-white text-sm font-medium truncate">{file.name}</div>
                    <div className="text-gray-500 text-xs">{new Date(file.updatedAt).toLocaleDateString('es-ES')}</div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  const lineCount = content.split('\n').length;
  const charCount = content.length;

  return (
    <div className="flex flex-col h-screen">
      {/* Toolbar */}
      <div className="bg-gray-900 border-b border-gray-800 px-4 py-3 flex items-center gap-4">
        <button
          onClick={() => selectFile(null)}
          className="p-1.5 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-all"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <input
          value={name}
          onChange={e => { setName(e.target.value); setSaved(false); }}
          className="bg-transparent text-white font-medium text-lg focus:outline-none border-b border-transparent focus:border-purple-500 px-1"
        />

        <div className="flex-1" />

        <div className="flex items-center gap-4 text-xs text-gray-500">
          {selectedFile.encrypted && (
            <span className="flex items-center gap-1 text-green-500">
              <Lock className="w-3 h-3" /> Cifrado
            </span>
          )}
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {new Date(selectedFile.updatedAt).toLocaleString('es-ES')}
          </span>
          {selectedFile.tags.length > 0 && (
            <span className="flex items-center gap-1">
              <Tag className="w-3 h-3" />
              {selectedFile.tags.join(', ')}
            </span>
          )}
        </div>

        <button
          onClick={handleSave}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            saved
              ? 'bg-gray-800 text-gray-500 cursor-default'
              : 'bg-green-600 hover:bg-green-500 text-white'
          }`}
          disabled={saved}
        >
          <Save className="w-4 h-4" />
          {saved ? 'Guardado' : 'Guardar'}
        </button>
      </div>

      {/* Editor */}
      <div className="flex-1 flex overflow-hidden">
        {/* Line numbers */}
        <div className="bg-gray-950 text-gray-600 text-xs font-mono py-4 px-3 text-right select-none overflow-hidden leading-6 border-r border-gray-800">
          {Array.from({ length: lineCount }, (_, i) => (
            <div key={i}>{i + 1}</div>
          ))}
        </div>

        {/* Text area */}
        <textarea
          value={content}
          onChange={e => handleContentChange(e.target.value)}
          className="flex-1 bg-gray-950 text-gray-200 font-mono text-sm p-4 resize-none focus:outline-none leading-6"
          spellCheck={false}
        />
      </div>

      {/* Status bar */}
      <div className="bg-gray-900 border-t border-gray-800 px-4 py-1.5 flex items-center gap-4 text-xs text-gray-500">
        <span>Líneas: {lineCount}</span>
        <span>Caracteres: {charCount}</span>
        <span>Tamaño: {new Blob([content]).size > 1024 ? `${(new Blob([content]).size / 1024).toFixed(1)} KB` : `${new Blob([content]).size} B`}</span>
        <span className="flex-1" />
        <span>{selectedFile.type.toUpperCase()}</span>
        <span>UTF-8</span>
      </div>
    </div>
  );
}
