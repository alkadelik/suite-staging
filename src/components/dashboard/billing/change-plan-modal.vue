<script setup>
import { Icon } from "@iconify/vue";
import { computed } from "vue";
import AppButton from "~/components/common/app-button.vue";
import Chip from "~/components/common/chip.vue";
import Modal from "~/components/common/modal.vue";

defineProps({ modelValue: Boolean, loading: Boolean, plan: Object });
const emit = defineEmits(["update:modelValue"]);

const subDetails = computed(() => [
  { icon: "solar:shield-star-bold-duotone", label: "Status", value: "active" },
  { icon: "ph:timer-duotone", label: "Interval", value: "Monthly" },
  {
    icon: "solar:calendar-bold-duotone",
    label: "Last Payment Date",
    value: new Date().toDateString(),
  },
  {
    icon: "solar:calendar-bold-duotone",
    label: "Next Payment Date",
    value: new Date().toDateString(),
  },
]);
</script>

<template>
  <Modal
    :open="modelValue"
    title="Subscription Plan"
    size="md"
    @update:open="emit('update:modelValue', $event)"
  >
    <h2 class="text-base font-medium">Basic Plan</h2>
    <div class="space-y-1 text-sm">
      <div v-for="(item, v) in subDetails" :key="v" class="flex justify-between gap-1 py-2">
        <div class="inline-flex gap-2 items-center text-brand-400">
          <Icon :icon="item.icon" class="h-5 w-5 text-brand-300" />
          <p>{{ item.label }}</p>
        </div>
        <Chip v-if="item.label === 'Status'" dense :label="item.value" class="capitalize" />
        <span v-else class="text-right font-medium">{{ item.value }}</span>
      </div>
    </div>
    <AppButton label="Change Plan" class="w-full mt-4" />
  </Modal>
</template>
