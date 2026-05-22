<script setup lang="ts">
import { computed } from 'vue';
import { useEquityStore } from '@/stores/equity';
import { useTradesStore } from '@/stores/trades';
import { useConfigStore } from '@/stores/config';
import { toNum, fmtUsd, fmtPct } from '@/api/types';

const equity = useEquityStore();
const trades = useTradesStore();
const config = useConfigStore();

const balance = computed(() => toNum(equity.balance?.balance));
const equityVal = computed(() => toNum(equity.balance?.equity));
const dailyPnl = computed(() => toNum(equity.balance?.dailyPnl));
const dd = computed(() => equity.drawdownPct);
const wr = computed(() => trades.winRate);

const healthStatus = computed(() => config.health?.status ?? 'UNKNOWN');
const healthClass = computed(() => {
  switch (healthStatus.value) {
    case 'UP':
      return 'pill-ok';
    case 'DEGRADED':
      return 'pill-warn';
    case 'DOWN':
      return 'pill-crit';
    default:
      return 'pill-info';
  }
});
</script>

<template>
  <header class="topbar">
    <div class="brand">
      <span class="brand-title">The Green Panter</span>
      <span class="brand-sub">Trading Dashboard v2</span>
    </div>

    <div class="kpis">
      <div class="kpi">
        <span class="kpi-label">Balance</span>
        <span class="kpi-value num">${{ balance.toFixed(2) }}</span>
      </div>
      <div class="kpi">
        <span class="kpi-label">Equity</span>
        <span class="kpi-value num">${{ equityVal.toFixed(2) }}</span>
      </div>
      <div class="kpi">
        <span class="kpi-label">P&amp;L hoy</span>
        <span
          class="kpi-value num"
          :class="{ 'num-pos': dailyPnl > 0, 'num-neg': dailyPnl < 0 }"
        >{{ fmtUsd(dailyPnl) }}</span>
      </div>
      <div class="kpi">
        <span class="kpi-label">WR</span>
        <span class="kpi-value num">{{ fmtPct(wr, 1) }}</span>
      </div>
      <div class="kpi">
        <span class="kpi-label">Drawdown</span>
        <span class="kpi-value num">{{ fmtPct(dd, 2) }}</span>
      </div>
      <div class="kpi status">
        <span class="kpi-label">Sistema</span>
        <span class="pill" :class="healthClass">{{ healthStatus }}</span>
      </div>
    </div>
  </header>
</template>

<style scoped>
.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 18px;
  background: linear-gradient(90deg, var(--azul) 0%, var(--violeta) 100%);
  color: white;
  border-bottom: 3px solid var(--naranja);
  flex-wrap: wrap;
  gap: 12px;
}

.brand {
  display: flex;
  flex-direction: column;
  line-height: 1.1;
}
.brand-title {
  font-family: var(--titular);
  font-size: 1.6rem;
  color: var(--crema);
}
.brand-sub {
  font-size: 11px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.75);
}

.kpis {
  display: flex;
  gap: 18px;
  align-items: center;
  flex-wrap: wrap;
}

.kpi {
  display: flex;
  flex-direction: column;
  min-width: 80px;
}
.kpi-label {
  font-size: 11px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.7);
}
.kpi-value {
  font-size: 1.15rem;
  font-weight: 700;
  color: white;
}
.kpi-value.num-pos {
  color: #c1f5cd;
}
.kpi-value.num-neg {
  color: #ffd1c8;
}

@media (max-width: 480px) {
  .kpi {
    min-width: 60px;
  }
  .kpi-value {
    font-size: 0.95rem;
  }
  .brand-sub {
    display: none;
  }
}
</style>
