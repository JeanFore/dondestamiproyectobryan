import { apiClient } from '@/core/api/client';
import { ConnectorStatusDto } from '@/core/api/dto';
import { endpoints } from '@/core/api/endpoints';
import { mapConnector } from '@/core/api/mappers';
import { Connector } from '@/core/types/connectors';

export async function fetchConnectors(): Promise<Connector[]> {
  const { data } = await apiClient.get<ConnectorStatusDto[]>(endpoints.connectors.list());
  return data.map(mapConnector);
}

export async function fetchConnector(name: string): Promise<Connector> {
  const { data } = await apiClient.get<ConnectorStatusDto>(endpoints.connectors.byName(name));
  return mapConnector(data);
}
