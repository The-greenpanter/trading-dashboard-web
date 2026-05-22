<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import {
  createChart,
  type IChartApi,
  type ISeriesApi,
  type CandlestickData,
  type SeriesMarker,
  type Time,
  type UTCTimestamp,
} from 'lightweight-charts';
import type { TradeDto } from '@/api/types';
import { toNum } from '@/api/types';

const props = defineProps<{
  trades: TradeDto[];
  symbol?: string;
  /** Optional pre-fetched candles. If empty, we synthesise a synthetic series
   *  around trade entry prices so the chart still renders. */
  candles?: CandlestickData[];
}>();

const container = ref<HTMLDivElement | null>(null);
let chart: IChartApi | null = null;
let series: ISeriesApi<'Candlestick'> | null = null;

function syntheticCandles(trades: TradeDto[]): CandlestickData[] {
  // Build a smooth synthetic OHLC series from trade entries — only used as a
  // visual placeholder when /api/candles is not implemented yet. Real data
  // can be plugged in by passing `candles` prop.
  if (!trades.length) {
    return [];
  }
  const sorted = [...trades].sort(
    (a, b) => new Date(a.entryTime).getTime() - new Date(b.entryTime).getTime(),
  );
  const out: CandlestickData[] = [];
  let last = toNum(sorted[0].entryPrice) || 1.2345;
  for (const t of sorted) {
    const px = toNum(t.entryPrice) || last;
    const open = last;
    const close = px;
    const high = Math.max(open, close) * 1.0005;
    const low = Math.min(open, close) * 0.9995;
    const time = Math.floor(new Date(t.entryTime).getTime() / 1000) as UTCTimestamp;
    out.push({ time: time as Time, open, high, low, close });
    last = close;
  }
  // Dedup by time (Lightweight Charts requires strictly ascending unique times)
  const seen = new Set<number>();
  return out
    .filter((c) => {
      const key = c.time as number;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => (a.time as number) - (b.time as number));
}

function makeMarkers(trades: TradeDto[]): SeriesMarker<Time>[] {
  const markers: SeriesMarker<Time>[] = [];
  for (const t of trades) {
    const isLong = t.direction === 'LONG' || t.direction === 'BUY';
    const entryT = Math.floor(new Date(t.entryTime).getTime() / 1000) as UTCTimestamp;
    markers.push({
      time: entryT as Time,
      position: isLong ? 'belowBar' : 'aboveBar',
      color: isLong ? '#1f6a36' : '#8b1a05',
      shape: isLong ? 'arrowUp' : 'arrowDown',
      text: isLong ? 'L' : 'S',
    });
    if (t.exitTime && t.result !== 'OPEN') {
      const exitT = Math.floor(new Date(t.exitTime).getTime() / 1000) as UTCTimestamp;
      const win = t.result === 'WIN';
      markers.push({
        time: exitT as Time,
        position: 'inBar',
        color: win ? '#3895ea' : '#f27507',
        shape: 'circle',
        text: win ? 'W' : 'L',
      });
    }
  }
  // Sort + dedup by time (must be ascending)
  return markers.sort((a, b) => (a.time as number) - (b.time as number));
}

function render() {
  if (!chart || !series) return;
  const data = props.candles?.length ? props.candles : syntheticCandles(props.trades);
  series.setData(data);
  series.setMarkers(makeMarkers(props.trades));
  if (data.length) {
    chart.timeScale().fitContent();
  }
}

onMounted(() => {
  if (!container.value) return;
  chart = createChart(container.value, {
    autoSize: true,
    layout: {
      background: { color: '#ffffff' },
      textColor: '#0d0d0d',
      fontFamily: 'Vollkorn, Georgia, serif',
    },
    grid: {
      vertLines: { color: 'rgba(13,13,13,0.05)' },
      horzLines: { color: 'rgba(13,13,13,0.05)' },
    },
    rightPriceScale: { borderColor: 'rgba(13,13,13,0.12)' },
    timeScale: { borderColor: 'rgba(13,13,13,0.12)', timeVisible: true, secondsVisible: false },
  });
  series = chart.addCandlestickSeries({
    upColor: '#1f6a36',
    downColor: '#8b1a05',
    borderUpColor: '#1f6a36',
    borderDownColor: '#8b1a05',
    wickUpColor: '#1f6a36',
    wickDownColor: '#8b1a05',
  });
  render();
});

watch(
  () => [props.trades, props.candles, props.symbol],
  () => render(),
  { deep: true },
);

onBeforeUnmount(() => {
  chart?.remove();
  chart = null;
  series = null;
});
</script>

<template>
  <div class="chart-wrap">
    <div class="chart-header">
      <strong>{{ symbol || 'Todos los símbolos' }}</strong>
      <span class="muted small">M5 · markers: L/S entry, W/L exit</span>
    </div>
    <div ref="container" class="chart-host"></div>
  </div>
</template>

<style scoped>
.chart-wrap {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--r-lg);
  padding: 12px;
  margin-bottom: var(--pad);
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.chart-host {
  width: 100%;
  height: 420px;
}

.small {
  font-size: 12px;
}

@media (max-width: 900px) {
  .chart-host {
    height: 320px;
  }
}
@media (max-width: 480px) {
  .chart-host {
    height: 240px;
  }
}
</style>
