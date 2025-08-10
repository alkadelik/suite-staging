<script setup>
import { formatNaira } from "~/utilities/formatNaira";

defineProps({
  detail: {
    type: Object,
    default: () => ({
      title: "",
      data: [],
    }),
  },
});

const formatType = (type) => {
  return type
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join("");
};
</script>
<template>
  <div v-if="detail.data?.length" class="flex flex-col gap-4">
    <h2 class="text-md font-semibold mt-4">{{ detail.title }}</h2>
    <div class="w-full flex flex-col">
      <div
        v-for="(item, index) in detail.data"
        :key="index"
        :class="['flex justify-between items-center py-3']"
      >
        <div class="flex items-center gap-2">
          <span class="text-sm font-normal">{{ formatType(item.type) }} ({{ item.count }})</span>
        </div>
        <span class="text-sm font-normal">{{ formatNaira(item.amount, true) }}</span>
      </div>
    </div>
  </div>
</template>
