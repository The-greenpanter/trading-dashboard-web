<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import EquityCurve from '@/components/EquityCurve.vue';
import { useEquityStore } from '@/stores/equity';

const equity = useEquityStore();
const days = ref<number>(7);

onMounted(() => equity.refreshHistory(days.value));
watch(days, (d) => equity.refreshHistory(d));
</script>

<template>
  <div>
    <div class="card">
      <div class="row">
        <div class="field" style="margin: 0">
          <label>Rango (días)</label>
          <select v-model.number="days">
            <option :value="1">1</option>
            <option :value="7">7</option>
            <option :value="30">30</option>
            <option :value="90">90</option>
            <option :value="365">365</option>
          </select>
        </div>
      </div>
    </div>
    <EquityCurve />
  </div>
</template>
