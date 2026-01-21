export type BrokerMode = 'PAPER' | 'REAL' | 'UNKNOWN';

export interface ConnectorSettings {
  host?: string;
  port?: number;
  clientId?: number;
  account?: string;
  readonly?: boolean;
}

export interface Connector {
  name: string;
  brokerType: string;
  isConnected: boolean;
  isRunning: boolean;
  reconnect: boolean;
  keepaliveInterval: number;
  taskState: 'running' | 'idle' | 'not_started';
  mode: BrokerMode;
  account?: string | null;
  lastConnectedAt?: Date | null;
  lastError?: string | null;
  lastErrorAt?: Date | null;
  settings?: ConnectorSettings;
}
