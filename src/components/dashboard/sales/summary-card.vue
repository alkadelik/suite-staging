<script setup>
import { Icon } from "@iconify/vue";
import AppIcon from "~/components/common/app-icon.vue";
import LoadingIcon from "~/components/common/loading-icon.vue";

defineProps({ items: { type: Array, default: () => [] }, loading: Boolean });
</script>

<template>
  <div class="border border-brand-200 rounded-lg bg-brand-50 overflow-hidden">
    <div v-if="loading" class="p-8">
      <LoadingIcon class="!py-2" />
    </div>
    <div v-else class="grid grid-cols-2">
      <div
        v-for="(item, i) in items"
        :key="i"
        :class="[
          'py-3 px-3.5',
          // Right border logic - show for first column of each pair (0, 2, 4...)
          // but not if it's the last item
          { 'border-r border-brand-200': i % 2 === 0 && i !== items.length - 1 },
          // Bottom border logic - show for all items except those in the last row
          { 'border-b border-brand-200': i < Math.floor((items.length - 1) / 2) * 2 },
        ]"
      >
        <div class="inline-flex gap-1 items-center">
          <span
            class="flex justify-center items-center h-6 w-6 border border-brand-200 bg-white rounded-md"
          >
            <Icon v-if="item.icon.includes(':')" :icon="item.icon" :class="item.color" />
            <AppIcon v-else :name="item.icon" size="20" :class="item.color" />
          </span>
          <h4 class="text-sm text-brand-400 flex items-end gap-1.5">
            {{ item.label }}
            <span
              v-if="item.labelTag"
              class="h-5 w-fit !px-2.5 text-[12px] font-medium rounded-xl inline-flex items-center justify-center bg-brand-50 text-brand-400"
              :class="item.labelTagClass"
            >
              {{ item.labelTag }}
            </span>
          </h4>
        </div>
        <p class="text-brand-600 font-bold text-xl flex items-end gap-1.5">
          {{ item.value }}
          <span
            v-if="item.valueTag"
            class="h-5 w-fit !px-2.5 text-[12px] font-medium rounded-xl inline-flex items-center justify-center bg-brand-50 text-brand-400"
            :class="item.valueTagClass"
          >
            {{ item.valueTag }}
          </span>
        </p>
      </div>
    </div>
  </div>
</template>
