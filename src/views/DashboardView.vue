<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { useTradesStore } from '@/stores/trades';
import { useEquityStore } from '@/stores/equity';
import CandleChart from '@/components/CandleChart.vue';
import { toNum, fmtUsd } from '@/api/types';

const trades = useTradesStore();
const equity = useEquityStore();

onMounted(async () => {
  if (!trades.page) await trades.refresh();
  if (!equity.history.length) await equity.refreshHistory();
});

const lastTrades = computed(() => trades.trades.slice(0, 5));
const symbol = computed(() => trades.filters.symbol || 'Global');
</script>

<template>
  <div>
    <div class="kpi-row">
      <div class="card kpi-mini">
        <div class="muted small">Balance</div>
        <div class="big num">${{ toNum(equity.balance?.balance).toFixed(2) }}</div>
      </div>
      <div class="card kpi-mini">
        <div class="muted small">Equity</div>
        <div class="big num">${{ toNum(equity.balance?.equity).toFixed(2) }}</div>
      </div>
      <div class="card kpi-mini">
        <div class="muted small">Posiciones abiertas</div>
        <div class="big num">{{ equity.balance?.openPositions ?? 0 }}</div>
      </div>
      <div class="card kpi-mini">
        <div class="muted small">P&amp;L diario</div>
        <div
          class="big num"
          :class="{
            'num-pos': toNum(equity.balance?.dailyPnl) > 0,
            'num-neg': toNum(equity.balance?.dailyPnl) < 0,
          }"
        >{{ fmtUsd(equity.balance?.dailyPnl) }}</div>
      </div>
    </div>

    <CandleChart :trades="trades.trades" :symbol="symbol" />

    <div class="card">
      <div class="spread">
        <h3>Últimos trades</h3>
        <router-link to="/trades" class="muted small">Ver todos →</router-link>
      </div>
      <div v-if="!lastTrades.length" class="empty">Sin trades aún.</div>
      <table v-else class="data">
        <thead>
          <tr>
            <th>Símbolo</th>
            <th>Dir</th>
            <th>Score</th>
            <th class="num">P&amp;L</th>
            <th>Resultado</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="t in lastTrades" :key="t.id">
            <td>{{ t.symbol }}</td>
            <td>{{ t.direction }}</td>
            <td class="num">{{ t.score }}</td>
            <td
              class="num"
              :class="{
                'num-pos': toNum(t.profitUsd) > 0,
                'num-neg': toNum(t.profitUsd) < 0,
              }"
            >{{ t.profitUsd != null ? fmtUsd(t.profitUsd) : '—' }}</td>
            <td>
              <span
                class="pill"
                :class="{
                  'pill-win': t.result === 'WIN',
                  'pill-loss': t.result === 'LOSS',
                  'pill-be': t.result === 'BE',
                  'pill-open': t.result === 'OPEN',
                }"
              >{{ t.result }}</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.kpi-row {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 12px;
  margin-bottom: var(--pad);
}
.kpi-mini {
  margin: 0;
  padding: 12px;
}
.big {
  font-size: 1.6rem;
  font-weight: 700;
}
.small {
  font-size: 12px;
}
</style>
