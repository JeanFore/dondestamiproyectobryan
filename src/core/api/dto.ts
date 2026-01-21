// Tipos directos del backend (snake_case conservado)

export interface ConnectorSettingsDto {
  host?: string | null;
  port?: number | null;
  client_id?: number | null;
  account?: string | null;
  readonly?: boolean | null;
}

export interface ConnectorStatusDto {
  name: string;
  broker_type: string;
  is_connected: boolean;
  is_running: boolean;
  reconnect: boolean;
  keepalive_interval: number;
  task_state: 'running' | 'idle' | 'not_started';
  mode?: string | null;
  profile?: string | null;
  account?: string | null;
  last_connected_at?: string | null;
  last_error?: string | null;
  last_error_at?: string | null;
  settings?: ConnectorSettingsDto | null;
}
