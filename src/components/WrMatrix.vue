<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useWrStore } from '@/stores/wr';

const wr = useWrStore();
const groupBy = ref<string>('symbol');
const minN = ref<number>(1);

const cells = computed(() => wr.cells);

function colorFor(pct: number): string {
  // Diverging palette around 50% — orange below, blue above.
  if (pct >= 60) return 'rgba(31, 106, 54, 0.85)';
  if (pct >= 50) return 'rgba(56, 149, 234, 0.85)';
  if (pct >= 35) return 'rgba(255, 178, 60, 0.85)';
  return 'rgba(139, 26, 5, 0.85)';
}

function dimsLabel(dims: Record<string, string>): string {
  return Object.values(dims).join(' · ');
}

async function reload() {
  await wr.refresh(groupBy.value, minN.value);
}

onMounted(reload);
watch([groupBy, minN], reload);
</script>

<template>
  <div class="card">
    <div class="spread" style="margin-bottom: 10px">
      <h3>Win-rate por agrupación</h3>
      <span v-if="wr.usingFallback" class="pill pill-warn">datos de respaldo</span>
    </div>

    <div class="row" style="margin-bottom: 12px">
      <div class="field" style="margin: 0">
        <label>Group by</label>
        <select v-model="groupBy">
          <option value="symbol">symbol</option>
          <option value="direction">direction</option>
          <option value="symbol+direction">symbol + direction</option>
          <option value="symbol+session">symbol + session</option>
          <option value="score">score</option>
          <option value="hour">hour</option>
          <option value="session">session</option>
        </select>
      </div>
      <div class="field" style="margin: 0">
        <label>min N</label>
        <input type="number" min="1" v-model.number="minN" />
      </div>
    </div>

    <div v-if="!cells.length" class="empty">Sin datos suficientes.</div>

    <div v-else class="matrix">
      <div
        v-for="(c, i) in cells"
        :key="i"
        class="cell"
        :style="{ background: colorFor(c.wrPct) }"
      >
        <div class="label">{{ dimsLabel(c.dims) }}</div>
        <div class="pct num">{{ c.wrPct.toFixed(1) }}%</div>
        <div class="n muted">{{ c.wins }}/{{ c.n }}</div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.matrix {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 10px;
}

.cell {
  padding: 10px;
  border-radius: var(--r-md);
  color: white;
  text-align: center;
  min-height: 80px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.label {
  font-size: 12px;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}
.pct {
  font-size: 1.4rem;
  font-weight: 700;
}
.n {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.85) !important;
}
</style>
