<script setup lang="ts">
import { onMounted } from 'vue';
import { useConfigStore } from '@/stores/config';
import ConfigViewer from '@/components/ConfigViewer.vue';

const config = useConfigStore();
onMounted(() => config.refresh());
</script>

<template>
  <ConfigViewer />
</template>
