export interface StoredFile {
  id: string;
  name: string;
  type: 'text' | 'json' | 'image' | 'document' | 'code' | 'other';
  content: string;
  size: number;
  encrypted: boolean;
  createdAt: string;
  updatedAt: string;
  tags: string[];
  folder: string;
}

export interface Folder {
  id: string;
  name: string;
  icon: string;
  color: string;
  createdAt: string;
}

export interface ServerConfig {
  serverName: string;
  onionAddress: string;
  isOnline: boolean;
  uptime: number;
  startedAt: string;
  password: string;
  circuitNodes: CircuitNode[];
}

export interface CircuitNode {
  id: string;
  name: string;
  ip: string;
  country: string;
  flag: string;
  latency: number;
}

export interface ActivityLog {
  id: string;
  action: string;
  details: string;
  timestamp: string;
  type: 'info' | 'warning' | 'success' | 'error';
}

export type View = 'dashboard' | 'files' | 'editor' | 'terminal' | 'settings' | 'circuit';
