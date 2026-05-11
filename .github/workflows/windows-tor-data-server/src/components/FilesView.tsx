import { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Plus, Search, Trash2, FileText, Image, Code, File,
  Lock, Unlock, Tag, FolderPlus, Download, Upload, Eye
} from 'lucide-react';
import type { StoredFile } from '../types';

function getFileIcon(type: StoredFile['type']) {
  switch (type) {
    case 'text': return <FileText className="w-5 h-5 text-blue-400" />;
    case 'image': return <Image className="w-5 h-5 text-green-400" />;
    case 'code': return <Code className="w-5 h-5 text-yellow-400" />;
    case 'json': return <Code className="w-5 h-5 text-purple-400" />;
    case 'document': return <FileText className="w-5 h-5 text-amber-400" />;
    default: return <File className="w-5 h-5 text-gray-400" />;
  }
}

export default function FilesView() {
  const {
    files, folders, selectedFolder, setSelectedFolder,
    addFile, deleteFile, selectFile, setView,
    addFolder, deleteFolder
  } = useApp();
  const [search, setSearch] = useState('');
  const [showNewFile, setShowNewFile] = useState(false);
  const [showNewFolder, setShowNewFolder] = useState(false);
  const [newFile, setNewFile] = useState({ name: '', type: 'text' as StoredFile['type'], content: '', tags: '' });
  const [newFolderName, setNewFolderName] = useState('');
  const [previewFile, setPreviewFile] = useState<StoredFile | null>(null);

  const filteredFiles = files.filter(f => {
    const matchesFolder = selectedFolder === 'all' || f.folder === selectedFolder;
    const matchesSearch = f.name.toLowerCase().includes(search.toLowerCase()) ||
      f.tags.some(t => t.toLowerCase().includes(search.toLowerCase()));
    return matchesFolder && matchesSearch;
  });

  const handleCreateFile = () => {
    if (!newFile.name.trim()) return;
    addFile({
      name: newFile.name,
      type: newFile.type,
      content: newFile.content,
      size: new Blob([newFile.content]).size,
      encrypted: true,
      tags: newFile.tags.split(',').map(t => t.trim()).filter(Boolean),
      folder: selectedFolder === 'all' ? 'documents' : selectedFolder,
    });
    setNewFile({ name: '', type: 'text', content: '', tags: '' });
    setShowNewFile(false);
  };

  const handleCreateFolder = () => {
    if (!newFolderName.trim()) return;
    addFolder(newFolderName, '📂', '#7c3aed');
    setNewFolderName('');
    setShowNewFolder(false);
  };

  const handleExport = (file: StoredFile) => {
    const blob = new Blob([file.content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.name;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.multiple = true;
    input.onchange = async (e) => {
      const target = e.target as HTMLInputElement;
      const fileList = target.files;
      if (!fileList) return;
      for (const f of Array.from(fileList)) {
        const content = await f.text();
        const ext = f.name.split('.').pop()?.toLowerCase() || '';
        let type: StoredFile['type'] = 'other';
        if (['txt', 'md'].includes(ext)) type = 'text';
        else if (['json'].includes(ext)) type = 'json';
        else if (['js', 'ts', 'py', 'html', 'css', 'jsx', 'tsx'].includes(ext)) type = 'code';
        else if (['jpg', 'png', 'gif', 'svg'].includes(ext)) type = 'image';
        else if (['doc', 'pdf', 'docx'].includes(ext)) type = 'document';

        addFile({
          name: f.name,
          type,
          content,
          size: f.size,
          encrypted: true,
          tags: [ext],
          folder: selectedFolder === 'all' ? 'documents' : selectedFolder,
        });
      }
    };
    input.click();
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Archivos</h2>
          <p className="text-gray-500 text-sm mt-1">{files.length} archivos almacenados de forma segura</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleImport}
            className="flex items-center gap-2 bg-gray-800 hover:bg-gray-700 text-gray-300 px-4 py-2 rounded-lg text-sm transition-all"
          >
            <Upload className="w-4 h-4" />
            Importar
          </button>
          <button
            onClick={() => setShowNewFolder(true)}
            className="flex items-center gap-2 bg-gray-800 hover:bg-gray-700 text-gray-300 px-4 py-2 rounded-lg text-sm transition-all"
          >
            <FolderPlus className="w-4 h-4" />
            Carpeta
          </button>
          <button
            onClick={() => setShowNewFile(true)}
            className="flex items-center gap-2 bg-purple-600 hover:bg-purple-500 text-white px-4 py-2 rounded-lg text-sm transition-all"
          >
            <Plus className="w-4 h-4" />
            Nuevo archivo
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
        <input
          type="text"
          placeholder="Buscar archivos por nombre o etiqueta..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full bg-gray-900 border border-gray-800 rounded-lg pl-10 pr-4 py-2.5 text-white placeholder-gray-600 focus:outline-none focus:border-purple-500 text-sm"
        />
      </div>

      <div className="flex gap-6">
        {/* Folders sidebar */}
        <div className="w-48 shrink-0 space-y-1">
          {folders.map(folder => (
            <div key={folder.id} className="group flex items-center">
              <button
                onClick={() => setSelectedFolder(folder.id)}
                className={`flex-1 flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all ${
                  selectedFolder === folder.id
                    ? 'bg-purple-600/20 text-purple-400'
                    : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                }`}
              >
                <span>{folder.icon}</span>
                <span className="truncate">{folder.name}</span>
              </button>
              {!['all', 'documents', 'images', 'code', 'notes'].includes(folder.id) && (
                <button
                  onClick={() => deleteFolder(folder.id)}
                  className="opacity-0 group-hover:opacity-100 p-1 text-gray-600 hover:text-red-400 transition-all"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              )}
            </div>
          ))}
        </div>

        {/* Files grid */}
        <div className="flex-1">
          {filteredFiles.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-gray-600">
              <FileText className="w-16 h-16 mb-4" />
              <p className="text-lg font-medium">No hay archivos</p>
              <p className="text-sm mt-1">Crea un archivo nuevo o importa uno existente</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2">
              {filteredFiles.map(file => (
                <div
                  key={file.id}
                  className="bg-gray-900 border border-gray-800 rounded-lg p-4 hover:border-gray-700 transition-all group"
                >
                  <div className="flex items-center gap-4">
                    <div className="p-2 bg-gray-800 rounded-lg">
                      {getFileIcon(file.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-white font-medium text-sm truncate">{file.name}</div>
                      <div className="flex items-center gap-3 text-xs text-gray-500 mt-1">
                        <span>{new Date(file.updatedAt).toLocaleDateString('es-ES')}</span>
                        <span>{file.size > 1024 ? `${(file.size / 1024).toFixed(1)} KB` : `${file.size} B`}</span>
                        {file.encrypted ? (
                          <span className="flex items-center gap-1 text-green-500"><Lock className="w-3 h-3" /> Cifrado</span>
                        ) : (
                          <span className="flex items-center gap-1 text-yellow-500"><Unlock className="w-3 h-3" /> Sin cifrar</span>
                        )}
                      </div>
                      {file.tags.length > 0 && (
                        <div className="flex items-center gap-1 mt-1">
                          <Tag className="w-3 h-3 text-gray-600" />
                          {file.tags.map(tag => (
                            <span key={tag} className="text-xs bg-gray-800 text-gray-400 px-1.5 py-0.5 rounded">{tag}</span>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all">
                      <button
                        onClick={() => setPreviewFile(file)}
                        className="p-2 text-gray-500 hover:text-blue-400 hover:bg-gray-800 rounded-lg transition-all"
                        title="Vista previa"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => { selectFile(file); setView('editor'); }}
                        className="p-2 text-gray-500 hover:text-purple-400 hover:bg-gray-800 rounded-lg transition-all"
                        title="Editar"
                      >
                        <FileText className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleExport(file)}
                        className="p-2 text-gray-500 hover:text-green-400 hover:bg-gray-800 rounded-lg transition-all"
                        title="Descargar"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => deleteFile(file.id)}
                        className="p-2 text-gray-500 hover:text-red-400 hover:bg-gray-800 rounded-lg transition-all"
                        title="Eliminar"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* New File Modal */}
      {showNewFile && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={() => setShowNewFile(false)}>
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 w-full max-w-lg" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-white mb-4">Nuevo Archivo</h3>
            <div className="space-y-4">
              <div>
                <label className="text-sm text-gray-400 block mb-1">Nombre</label>
                <input
                  value={newFile.name}
                  onChange={e => setNewFile(p => ({ ...p, name: e.target.value }))}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-purple-500"
                  placeholder="mi-archivo.txt"
                  autoFocus
                />
              </div>
              <div>
                <label className="text-sm text-gray-400 block mb-1">Tipo</label>
                <select
                  value={newFile.type}
                  onChange={e => setNewFile(p => ({ ...p, type: e.target.value as StoredFile['type'] }))}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-purple-500"
                >
                  <option value="text">Texto</option>
                  <option value="code">Código</option>
                  <option value="json">JSON</option>
                  <option value="document">Documento</option>
                  <option value="other">Otro</option>
                </select>
              </div>
              <div>
                <label className="text-sm text-gray-400 block mb-1">Contenido</label>
                <textarea
                  value={newFile.content}
                  onChange={e => setNewFile(p => ({ ...p, content: e.target.value }))}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-purple-500 h-32 font-mono resize-none"
                  placeholder="Escribe el contenido aquí..."
                />
              </div>
              <div>
                <label className="text-sm text-gray-400 block mb-1">Etiquetas (separadas por comas)</label>
                <input
                  value={newFile.tags}
                  onChange={e => setNewFile(p => ({ ...p, tags: e.target.value }))}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-purple-500"
                  placeholder="privado, notas, importante"
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setShowNewFile(false)} className="px-4 py-2 text-gray-400 hover:text-white text-sm">Cancelar</button>
              <button onClick={handleCreateFile} className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-sm">
                Crear archivo
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New Folder Modal */}
      {showNewFolder && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={() => setShowNewFolder(false)}>
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 w-full max-w-sm" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-white mb-4">Nueva Carpeta</h3>
            <input
              value={newFolderName}
              onChange={e => setNewFolderName(e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-purple-500"
              placeholder="Nombre de la carpeta"
              autoFocus
            />
            <div className="flex justify-end gap-3 mt-4">
              <button onClick={() => setShowNewFolder(false)} className="px-4 py-2 text-gray-400 hover:text-white text-sm">Cancelar</button>
              <button onClick={handleCreateFolder} className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-sm">Crear</button>
            </div>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {previewFile && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={() => setPreviewFile(null)}>
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 w-full max-w-2xl max-h-[80vh] overflow-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-white">{previewFile.name}</h3>
              <button onClick={() => setPreviewFile(null)} className="text-gray-500 hover:text-white">✕</button>
            </div>
            <pre className="bg-gray-800 rounded-lg p-4 text-sm text-gray-300 font-mono whitespace-pre-wrap overflow-auto max-h-96">
              {previewFile.content || '(vacío)'}
            </pre>
            <div className="mt-4 flex items-center gap-4 text-xs text-gray-500">
              <span>Creado: {new Date(previewFile.createdAt).toLocaleString('es-ES')}</span>
              <span>Modificado: {new Date(previewFile.updatedAt).toLocaleString('es-ES')}</span>
              <span>{previewFile.encrypted ? '🔒 Cifrado' : '🔓 Sin cifrar'}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
