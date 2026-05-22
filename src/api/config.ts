import { safeGet } from './client';
import type { ConfigChangeDto, ConfigDto, SystemHealthDto } from './types';

export function fetchCurrentConfig(): Promise<ConfigDto | null> {
  return safeGet<ConfigDto>('/api/config/current');
}

export function fetchConfigChanges(limit = 50): Promise<ConfigChangeDto[] | null> {
  return safeGet<ConfigChangeDto[]>('/api/config/changes', { limit });
}

export function fetchHealth(): Promise<SystemHealthDto | null> {
  return safeGet<SystemHealthDto>('/api/system/health');
}
