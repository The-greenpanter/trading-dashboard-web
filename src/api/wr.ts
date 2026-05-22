import { safeGet } from './client';
import type { WrCellDto } from './types';

export function fetchWr(groupBy = 'symbol', minN = 10): Promise<WrCellDto[] | null> {
  return safeGet<WrCellDto[]>('/api/wr', { groupBy, minN });
}
