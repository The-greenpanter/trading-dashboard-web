<script setup lang="ts">
import { useRouter } from 'vue-router';

const router = useRouter();
const tabs = [
  { to: '/dashboard', label: 'Resumen' },
  { to: '/trades', label: 'Trades' },
  { to: '/alerts', label: 'Alertas' },
  { to: '/wr', label: 'WR' },
  { to: '/equity', label: 'Equity' },
  { to: '/config', label: 'Config' },
  { to: '/system', label: 'Sistema' },
];

function isActive(path: string): boolean {
  return router.currentRoute.value.path.startsWith(path);
}
</script>

<template>
  <nav class="tabnav">
    <router-link
      v-for="t in tabs"
      :key="t.to"
      :to="t.to"
      class="tab"
      :class="{ active: isActive(t.to) }"
    >
      {{ t.label }}
    </router-link>
  </nav>
</template>

<style scoped>
.tabnav {
  display: flex;
  gap: 4px;
  overflow-x: auto;
  border-bottom: 1px solid var(--line);
  margin-bottom: 14px;
  background: var(--surface);
  border-radius: var(--r-md) var(--r-md) 0 0;
  padding: 4px 4px 0 4px;
}

.tab {
  padding: 10px 16px;
  color: var(--muted);
  font-weight: 700;
  border-bottom: 3px solid transparent;
  white-space: nowrap;
  text-decoration: none;
}

.tab:hover {
  color: var(--azul);
  text-decoration: none;
}

.tab.active {
  color: var(--violeta);
  border-bottom-color: var(--naranja);
}
</style>
