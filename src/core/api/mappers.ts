import { ConnectorStatusDto } from '@/core/api/dto';
import { BrokerMode, Connector, ConnectorSettings } from '@/core/types/connectors';

function toMode(value?: string | null): BrokerMode {
  const normalized = value?.trim().toUpperCase();
  if (normalized === 'REAL' || normalized === 'LIVE') {
    return 'REAL';
  }
  if (normalized === 'PAPER') {
    return 'PAPER';
  }
  return 'UNKNOWN';
}

function toDate(value?: string | null): Date | null | undefined {
  if (value === undefined) return undefined;
  if (value === null) return null;
  if (value.trim().length === 0) return null;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }
  return parsed;
}

function mapSettings(dto?: ConnectorStatusDto['settings']): ConnectorSettings | undefined {
  if (!dto) return undefined;
  return {
    host: dto.host ?? undefined,
    port: dto.port ?? undefined,
    clientId: dto.client_id ?? undefined,
    account: dto.account ?? undefined,
    readonly: dto.readonly ?? undefined,
  };
}

export function mapConnector(dto: ConnectorStatusDto): Connector {
  return {
    name: dto.name,
    brokerType: dto.broker_type,
    isConnected: dto.is_connected,
    isRunning: dto.is_running,
    reconnect: dto.reconnect,
    keepaliveInterval: dto.keepalive_interval,
    taskState: dto.task_state,
    mode: toMode(dto.mode ?? dto.profile),
    account: dto.account ?? null,
    lastConnectedAt: toDate(dto.last_connected_at),
    lastError: dto.last_error ?? null,
    lastErrorAt: toDate(dto.last_error_at),
    settings: mapSettings(dto.settings),
  };
}
