<script setup>
import Modal from "~/components/common/modal.vue";
import SummaryCard from "../sales/summary-card.vue";

defineProps({ modelValue: Boolean, loading: Boolean, items: Array });
const emit = defineEmits(["update:modelValue"]);
</script>

<template>
  <Modal
    :open="modelValue"
    title="Customer Analytics"
    size="md"
    @update:open="emit('update:modelValue', $event)"
  >
    <SummaryCard :items="items" />
  </Modal>
</template>
