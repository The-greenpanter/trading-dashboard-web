<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import {
  createChart,
  type IChartApi,
  type ISeriesApi,
  type LineData,
  type Time,
  type UTCTimestamp,
} from 'lightweight-charts';
import { useEquityStore } from '@/stores/equity';
import { toNum } from '@/api/types';

const equity = useEquityStore();
const container = ref<HTMLDivElement | null>(null);

let chart: IChartApi | null = null;
let balanceSeries: ISeriesApi<'Line'> | null = null;
let equitySeries: ISeriesApi<'Line'> | null = null;

function buildSeries() {
  const bal: LineData[] = [];
  const eq: LineData[] = [];
  for (const p of equity.history) {
    const t = Math.floor(new Date(p.ts).getTime() / 1000) as UTCTimestamp;
    bal.push({ time: t as Time, value: toNum(p.balance) });
    eq.push({ time: t as Time, value: toNum(p.equity) });
  }
  // Lightweight Charts requires strictly ascending unique times
  const seen = new Set<number>();
  const dedup = (arr: LineData[]) =>
    arr
      .filter((d) => {
        const k = d.time as number;
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
      })
      .sort((a, b) => (a.time as number) - (b.time as number));
  // dedup per series — reset seen between
  const balOut = dedup(bal);
  seen.clear();
  const eqOut = dedup(eq);
  return { balOut, eqOut };
}

function render() {
  if (!balanceSeries || !equitySeries) return;
  const { balOut, eqOut } = buildSeries();
  balanceSeries.setData(balOut);
  equitySeries.setData(eqOut);
  if (balOut.length) chart?.timeScale().fitContent();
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
    timeScale: { borderColor: 'rgba(13,13,13,0.12)', timeVisible: true },
  });
  balanceSeries = chart.addLineSeries({
    color: '#415AA6',
    lineWidth: 2,
    title: 'balance',
  });
  equitySeries = chart.addLineSeries({
    color: '#F27507',
    lineWidth: 2,
    lineStyle: 2,
    title: 'equity',
  });
  render();
});

watch(() => equity.history, render, { deep: true });

onBeforeUnmount(() => {
  chart?.remove();
  chart = null;
  balanceSeries = null;
  equitySeries = null;
});
</script>

<template>
  <div class="card">
    <div class="spread" style="margin-bottom: 8px">
      <h3>Curva de equity</h3>
      <span v-if="equity.usingFallback" class="pill pill-warn">datos de respaldo</span>
    </div>
    <div ref="container" class="eq-host"></div>
  </div>
</template>

<style scoped>
.eq-host {
  width: 100%;
  height: 340px;
}
@media (max-width: 480px) {
  .eq-host {
    height: 220px;
  }
}
</style>
