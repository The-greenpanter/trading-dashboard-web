<script setup lang="ts">
import { onMounted } from 'vue';
import TopBar from '@/components/TopBar.vue';
import Sidebar from '@/components/Sidebar.vue';
import TabNav from '@/components/TabNav.vue';
import { useEquityStore } from '@/stores/equity';
import { useConfigStore } from '@/stores/config';

const equity = useEquityStore();
const config = useConfigStore();

onMounted(async () => {
  await Promise.all([equity.refresh(), config.refreshHealth()]);
  // poll balance + health every 30s
  setInterval(() => {
    equity.refreshBalance();
    config.refreshHealth();
  }, 30_000);
});
</script>

<template>
  <div class="app-shell">
    <TopBar />
    <div class="app-body">
      <Sidebar />
      <div class="main-pane">
        <TabNav />
        <router-view v-slot="{ Component }">
          <component :is="Component" />
        </router-view>
      </div>
    </div>
  </div>
</template>
