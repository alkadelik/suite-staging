<script setup>
import Modal from "~/components/common/modal.vue";

defineProps({ modelValue: Boolean, loading: Boolean, plan: Object });
const emit = defineEmits(["update:modelValue"]);
</script>

<template>
  <Modal
    :open="modelValue"
    :title="`${plan?.name} Plan`"
    size="md"
    @update:open="emit('update:modelValue', $event)"
  >
    <div class="py-40"></div>
  </Modal>
</template>
