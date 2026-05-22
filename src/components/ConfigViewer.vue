<script setup lang="ts">
import { computed } from 'vue';
import { useConfigStore } from '@/stores/config';

const config = useConfigStore();

const yaml = computed(() => config.current?.yamlText ?? '');
const parsed = computed(() => config.current?.parsed ?? {});

function fmtJson(o: unknown): string {
  try {
    return JSON.stringify(o, null, 2);
  } catch {
    return String(o);
  }
}

function fmtTime(iso: string | null | undefined): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleString();
}
</script>

<template>
  <div>
    <div class="card">
      <div class="spread">
        <h3>Snapshot actual</h3>
        <span v-if="config.usingFallback" class="pill pill-warn">datos de respaldo</span>
      </div>
      <ul class="meta">
        <li><strong>ID:</strong> {{ config.current?.snapshotId ?? '—' }}</li>
        <li><strong>Capturado:</strong> {{ fmtTime(config.current?.capturedAt) }}</li>
        <li><strong>Commit:</strong> <code>{{ config.current?.gitCommit ?? '—' }}</code></li>
        <li><strong>SHA256:</strong> <code>{{ config.current?.sha256 ?? '—' }}</code></li>
      </ul>
    </div>

    <div class="card">
      <h3>YAML</h3>
      <pre>{{ yaml || '# (vacio)' }}</pre>
    </div>

    <div class="card">
      <h3>Parsed (JSON)</h3>
      <pre>{{ fmtJson(parsed) }}</pre>
    </div>

    <div class="card">
      <h3>Histórico de cambios</h3>
      <div v-if="!config.changes.length" class="empty">Sin cambios registrados.</div>
      <table v-else class="data">
        <thead>
          <tr>
            <th>Fecha</th>
            <th>Snapshot</th>
            <th>Anterior</th>
            <th>Resumen</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="c in config.changes" :key="c.id">
            <td>{{ fmtTime(c.changedAt) }}</td>
            <td class="num">{{ c.snapshotId }}</td>
            <td class="num">{{ c.prevSnapshotId ?? '—' }}</td>
            <td>{{ c.summary ?? '—' }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
ul.meta {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 6px 16px;
}
ul.meta li {
  font-size: 14px;
}
</style>
