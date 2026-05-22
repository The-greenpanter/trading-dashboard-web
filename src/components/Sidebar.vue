<script setup lang="ts">
import { ref, watch } from 'vue';
import { useTradesStore } from '@/stores/trades';
import { useAlertsStore } from '@/stores/alerts';
import type { TradeResult } from '@/api/types';

const SYMBOLS = ['EURUSD', 'GBPUSD', 'AUDUSD', 'USDJPY', 'USDCAD'];
const SESSIONS = ['', 'LONDON', 'NEW_YORK', 'TOKYO', 'SYDNEY'];
const RESULTS = ['', 'WIN', 'LOSS', 'BE', 'OPEN'];

const trades = useTradesStore();
const alerts = useAlertsStore();

const symbol = ref<string>('');
const direction = ref<string>('');
const result = ref<string>('');
const minScore = ref<number | ''>('');
const session = ref<string>('');
const open = ref<boolean>(window.innerWidth >= 900);

function apply() {
  trades.setFilters({
    symbol: symbol.value || undefined,
    direction: direction.value || undefined,
    result: (result.value || undefined) as TradeResult | undefined,
  });
  trades.refresh();
  alerts.setFilters({
    symbol: symbol.value || undefined,
    score: typeof minScore.value === 'number' ? minScore.value : undefined,
    queueStatus: session.value || undefined,
  });
  alerts.refresh();
}

function reset() {
  symbol.value = '';
  direction.value = '';
  result.value = '';
  minScore.value = '';
  session.value = '';
  apply();
}

watch([symbol, direction, result, minScore], () => apply());
</script>

<template>
  <aside class="sidebar" :class="{ open }">
    <button class="toggle" @click="open = !open" :aria-expanded="open">
      {{ open ? 'Ocultar filtros' : 'Filtros' }}
    </button>
    <div v-show="open" class="filters">
      <h3>Filtros</h3>

      <div class="field">
        <label>Símbolo</label>
        <select v-model="symbol">
          <option value="">Todos</option>
          <option v-for="s in SYMBOLS" :key="s" :value="s">{{ s }}</option>
        </select>
      </div>

      <div class="field">
        <label>Dirección</label>
        <select v-model="direction">
          <option value="">Todas</option>
          <option value="LONG">LONG</option>
          <option value="SHORT">SHORT</option>
          <option value="BUY">BUY</option>
          <option value="SELL">SELL</option>
        </select>
      </div>

      <div class="field">
        <label>Resultado</label>
        <select v-model="result">
          <option v-for="r in RESULTS" :key="r" :value="r">{{ r || 'Todos' }}</option>
        </select>
      </div>

      <div class="field">
        <label>Score mínimo (alertas)</label>
        <input
          type="number"
          step="1"
          min="0"
          max="6"
          v-model.number="minScore"
          placeholder="ej. 3"
        />
      </div>

      <div class="field">
        <label>Sesión</label>
        <select v-model="session">
          <option v-for="s in SESSIONS" :key="s" :value="s">{{ s || 'Todas' }}</option>
        </select>
      </div>

      <div class="row" style="margin-top: 12px">
        <button class="btn" @click="apply">Aplicar</button>
        <button class="btn ghost" @click="reset">Reset</button>
      </div>

      <p class="muted small">
        Los filtros se aplican a Trades, Alertas y al chart principal.
      </p>
    </div>
  </aside>
</template>

<style scoped>
.sidebar {
  background: var(--surface);
  border-right: 1px solid var(--line);
  padding: 12px;
  overflow: auto;
}

.toggle {
  display: none;
  width: 100%;
  background: var(--azul);
  color: white;
  border: none;
  padding: 8px;
  border-radius: var(--r-sm);
  margin-bottom: 8px;
}

.small {
  font-size: 12px;
}

@media (max-width: 900px) {
  .sidebar {
    border-right: none;
    border-bottom: 1px solid var(--line);
  }
  .toggle {
    display: block;
  }
}
</style>
