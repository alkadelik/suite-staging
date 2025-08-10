<script setup>
import { defineProps } from "vue";
import { formatNaira } from "~/utilities/formatNaira";

defineProps({
  sales: {
    type: Object,
    default: () => ({
      net: 0,
      gross: 0,
      refunds: 0,
      discount: 0,
      shipping: 0,
    }),
  },
});
</script>

<template>
  <div>
    <div class="text-center my-4">
      <h2 class="text-lg font-semibold mt-4">{{ formatNaira(sales[0]?.amount) }}</h2>
      <small>Net Sales</small>
    </div>

    <div class="w-full flex gap-1 h-4 rounded-md">
      <div
        v-for="(item, index) in sales"
        :key="'bar-' + index"
        :style="{
          width: `${(item.amount / Object.values(sales).reduce((sum, sale) => sum + sale.amount, 0)) * 100}%`,
        }"
        :class="`h-full block rounded-md ${item.legendColor}`"
      ></div>
    </div>

    <div>
      <div
        v-for="(item, index) in sales"
        :key="index"
        :class="[
          'flex justify-between items-center py-3',
          { 'border-b border-brand-200': index !== Object.keys(sales).length - 1 },
        ]"
      >
        <div class="flex items-center gap-2">
          <div :class="item.legendColor" class="w-4 h-4 rounded-md"></div>
          <span class="text-sm font-normal">{{ item.name }}</span>
        </div>
        <span class="text-sm font-normal">{{ formatNaira(item.amount) }}</span>
      </div>
    </div>
  </div>
</template>
