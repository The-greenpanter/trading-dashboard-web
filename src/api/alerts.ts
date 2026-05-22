import { safeGet } from './client';
import type { AlertDto, AlertFilters, Page } from './types';

function clean(f: AlertFilters): Record<string, unknown> {
  const o: Record<string, unknown> = {};
  if (f.symbol) o.symbol = f.symbol;
  if (typeof f.score === 'number') o.score = f.score;
  if (f.queueStatus) o.queueStatus = f.queueStatus;
  if (f.from) o.from = f.from;
  if (f.to) o.to = f.to;
  if (typeof f.page === 'number') o.page = f.page;
  if (typeof f.size === 'number') o.size = f.size;
  return o;
}

export function listAlerts(filters: AlertFilters = {}): Promise<Page<AlertDto> | null> {
  return safeGet<Page<AlertDto>>('/api/alerts', clean(filters));
}

export function recentAlerts(limit = 20): Promise<AlertDto[] | null> {
  return safeGet<AlertDto[]>('/api/alerts/recent', { limit });
}
