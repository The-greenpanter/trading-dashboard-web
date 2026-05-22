<script setup lang="ts">
import { onMounted } from 'vue';
import { useConfigStore } from '@/stores/config';
import SystemHealth from '@/components/SystemHealth.vue';

const config = useConfigStore();
onMounted(() => config.refreshHealth());
</script>

<template>
  <SystemHealth />
</template>
