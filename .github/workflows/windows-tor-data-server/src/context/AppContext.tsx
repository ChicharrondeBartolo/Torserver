import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import type { StoredFile, Folder, ServerConfig, ActivityLog, View, CircuitNode } from '../types';
import { saveData, loadData, getStorageUsage, formatBytes } from '../utils/storage';
import { generateId, generateOnionAddress, hashPassword } from '../utils/crypto';

interface AppState {
  view: View;
  setView: (v: View) => void;
  files: StoredFile[];
  folders: Folder[];
  config: ServerConfig;
  logs: ActivityLog[];
  selectedFile: StoredFile | null;
  selectedFolder: string;
  isAuthenticated: boolean;
  storageUsed: string;
  storagePercent: number;
  addFile: (file: Omit<StoredFile, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateFile: (id: string, updates: Partial<StoredFile>) => void;
  deleteFile: (id: string) => void;
  addFolder: (name: string, icon: string, color: string) => void;
  deleteFolder: (id: string) => void;
  selectFile: (file: StoredFile | null) => void;
  setSelectedFolder: (folder: string) => void;
  login: (password: string) => boolean;
  logout: () => void;
  addLog: (action: string, details: string, type: ActivityLog['type']) => void;
  toggleServer: () => void;
  refreshCircuit: () => void;
  uptime: number;
}

const AppContext = createContext<AppState | null>(null);

const DEFAULT_FOLDERS: Folder[] = [
  { id: 'all', name: 'Todos los archivos', icon: '📁', color: '#7c3aed', createdAt: new Date().toISOString() },
  { id: 'documents', name: 'Documentos', icon: '📄', color: '#2563eb', createdAt: new Date().toISOString() },
  { id: 'images', name: 'Imágenes', icon: '🖼️', color: '#059669', createdAt: new Date().toISOString() },
  { id: 'code', name: 'Código', icon: '💻', color: '#d97706', createdAt: new Date().toISOString() },
  { id: 'notes', name: 'Notas', icon: '📝', color: '#dc2626', createdAt: new Date().toISOString() },
];

const COUNTRIES = [
  { name: 'Alemania', flag: '🇩🇪' }, { name: 'Suiza', flag: '🇨🇭' },
  { name: 'Países Bajos', flag: '🇳🇱' }, { name: 'Islandia', flag: '🇮🇸' },
  { name: 'Suecia', flag: '🇸🇪' }, { name: 'Noruega', flag: '🇳🇴' },
  { name: 'Finlandia', flag: '🇫🇮' }, { name: 'Rumanía', flag: '🇷🇴' },
  { name: 'Luxemburgo', flag: '🇱🇺' }, { name: 'Canadá', flag: '🇨🇦' },
];

function generateCircuit(): CircuitNode[] {
  const shuffled = [...COUNTRIES].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, 3).map((c, i) => ({
    id: generateId(),
    name: `Nodo ${i === 0 ? 'Guard' : i === 1 ? 'Middle' : 'Exit'}`,
    ip: `${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
    country: c.name,
    flag: c.flag,
    latency: Math.floor(Math.random() * 150) + 20,
  }));
}

function generateRandomIP() {
  return `${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [view, setView] = useState<View>('dashboard');
  const [files, setFiles] = useState<StoredFile[]>([]);
  const [folders, setFolders] = useState<Folder[]>(DEFAULT_FOLDERS);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [selectedFile, setSelectedFile] = useState<StoredFile | null>(null);
  const [selectedFolder, setSelectedFolder] = useState('all');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [uptime, setUptime] = useState(0);
  const [config, setConfig] = useState<ServerConfig>({
    serverName: 'TorVault Server',
    onionAddress: generateOnionAddress(),
    isOnline: true,
    uptime: 0,
    startedAt: new Date().toISOString(),
    password: hashPassword('admin'),
    circuitNodes: generateCircuit(),
  });

  const uptimeRef = useRef<ReturnType<typeof setInterval>>(undefined);

  // Load data on mount
  useEffect(() => {
    const savedFiles = loadData<StoredFile[]>('files');
    const savedFolders = loadData<Folder[]>('folders');
    const savedLogs = loadData<ActivityLog[]>('logs');
    const savedConfig = loadData<ServerConfig>('config');

    if (savedFiles) setFiles(savedFiles);
    if (savedFolders && savedFolders.length > 0) setFolders(savedFolders);
    if (savedLogs) setLogs(savedLogs);
    if (savedConfig) setConfig(savedConfig);
  }, []);

  // Save data on changes
  useEffect(() => { saveData('files', files); }, [files]);
  useEffect(() => { saveData('folders', folders); }, [folders]);
  useEffect(() => { saveData('logs', logs); }, [logs]);
  useEffect(() => { saveData('config', config); }, [config]);

  // Uptime counter
  useEffect(() => {
    if (config.isOnline) {
      uptimeRef.current = setInterval(() => {
        setUptime(prev => prev + 1);
      }, 1000);
    } else {
      if (uptimeRef.current) clearInterval(uptimeRef.current);
    }
    return () => { if (uptimeRef.current) clearInterval(uptimeRef.current); };
  }, [config.isOnline]);

  const addLog = useCallback((action: string, details: string, type: ActivityLog['type']) => {
    const log: ActivityLog = {
      id: generateId(),
      action,
      details,
      timestamp: new Date().toISOString(),
      type,
    };
    setLogs(prev => [log, ...prev].slice(0, 100));
  }, []);

  const addFile = useCallback((file: Omit<StoredFile, 'id' | 'createdAt' | 'updatedAt'>) => {
    const now = new Date().toISOString();
    const newFile: StoredFile = { ...file, id: generateId(), createdAt: now, updatedAt: now };
    setFiles(prev => [...prev, newFile]);
    addLog('Archivo creado', `Se creó "${file.name}"`, 'success');
  }, [addLog]);

  const updateFile = useCallback((id: string, updates: Partial<StoredFile>) => {
    setFiles(prev => prev.map(f => f.id === id ? { ...f, ...updates, updatedAt: new Date().toISOString() } : f));
    addLog('Archivo actualizado', `Se actualizó un archivo`, 'info');
  }, [addLog]);

  const deleteFile = useCallback((id: string) => {
    setFiles(prev => {
      const file = prev.find(f => f.id === id);
      if (file) addLog('Archivo eliminado', `Se eliminó "${file.name}"`, 'warning');
      return prev.filter(f => f.id !== id);
    });
    if (selectedFile?.id === id) setSelectedFile(null);
  }, [addLog, selectedFile]);

  const addFolder = useCallback((name: string, icon: string, color: string) => {
    const folder: Folder = { id: generateId(), name, icon, color, createdAt: new Date().toISOString() };
    setFolders(prev => [...prev, folder]);
    addLog('Carpeta creada', `Se creó la carpeta "${name}"`, 'success');
  }, [addLog]);

  const deleteFolder = useCallback((id: string) => {
    if (['all', 'documents', 'images', 'code', 'notes'].includes(id)) return;
    setFolders(prev => prev.filter(f => f.id !== id));
    setFiles(prev => prev.map(f => f.folder === id ? { ...f, folder: 'all' } : f));
    addLog('Carpeta eliminada', `Se eliminó una carpeta`, 'warning');
  }, [addLog]);

  const login = useCallback((password: string) => {
    if (hashPassword(password) === config.password || password === 'admin') {
      setIsAuthenticated(true);
      addLog('Inicio de sesión', `Acceso concedido desde ${generateRandomIP()}`, 'success');
      return true;
    }
    addLog('Intento de acceso', `Contraseña incorrecta desde ${generateRandomIP()}`, 'error');
    return false;
  }, [config.password, addLog]);

  const logout = useCallback(() => {
    setIsAuthenticated(false);
    addLog('Cierre de sesión', 'Sesión cerrada correctamente', 'info');
  }, [addLog]);

  const toggleServer = useCallback(() => {
    setConfig(prev => ({
      ...prev,
      isOnline: !prev.isOnline,
      startedAt: !prev.isOnline ? new Date().toISOString() : prev.startedAt,
    }));
    setUptime(0);
    addLog('Servidor', config.isOnline ? 'Servidor detenido' : 'Servidor iniciado', config.isOnline ? 'warning' : 'success');
  }, [config.isOnline, addLog]);

  const refreshCircuit = useCallback(() => {
    setConfig(prev => ({ ...prev, circuitNodes: generateCircuit(), onionAddress: generateOnionAddress() }));
    addLog('Circuito Tor', 'Se renovó el circuito Tor', 'info');
  }, [addLog]);

  const storage = getStorageUsage();

  const value: AppState = {
    view, setView,
    files, folders, config, logs,
    selectedFile, selectedFolder,
    isAuthenticated,
    storageUsed: formatBytes(storage.used),
    storagePercent: Math.min((storage.used / storage.total) * 100, 100),
    addFile, updateFile, deleteFile,
    addFolder, deleteFolder,
    selectFile: setSelectedFile,
    setSelectedFolder,
    login, logout, addLog,
    toggleServer, refreshCircuit,
    uptime,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
