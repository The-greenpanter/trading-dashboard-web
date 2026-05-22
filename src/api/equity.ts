import { safeGet } from './client';
import type { BalanceSummaryDto, EquityPointDto } from './types';

export function fetchBalance(): Promise<BalanceSummaryDto | null> {
  return safeGet<BalanceSummaryDto>('/api/balance/current');
}

export function fetchEquityHistory(days = 7): Promise<EquityPointDto[] | null> {
  return safeGet<EquityPointDto[]>('/api/balance/history', { days });
}
