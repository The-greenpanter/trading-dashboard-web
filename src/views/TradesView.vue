<script setup lang="ts">
import { onMounted } from 'vue';
import { useTradesStore } from '@/stores/trades';
import CandleChart from '@/components/CandleChart.vue';
import TradesTable from '@/components/TradesTable.vue';

const trades = useTradesStore();

onMounted(async () => {
  if (!trades.page) await trades.refresh();
});
</script>

<template>
  <div>
    <CandleChart :trades="trades.trades" :symbol="trades.filters.symbol" />
    <TradesTable />
  </div>
</template>
