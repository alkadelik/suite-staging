<script setup>
import AppButton from "~/components/common/app-button.vue";
import AppIcon from "~/components/common/app-icon.vue";
import Modal from "~/components/common/modal.vue";

defineProps({ modelValue: Boolean, loading: Boolean });
const emit = defineEmits(["update:modelValue", "delete"]);
</script>

<template>
  <Modal :open="modelValue" size="md" centered @update:open="emit('update:modelValue', $event)">
    <div class="flex flex-col items-center justify-center gap-2 text-center">
      <AppIcon name="Trash" class="text-error" :size="56" />
      <p class="text-base font-medium">Do you want to delete this expense?</p>
      <p class="text-sm text-brand-400">
        This expense will be entirely removed from the list, and all its information will be erased.
      </p>
      <AppButton
        label="Delete Expense"
        :loading="loading"
        class="bg-error w-full focus:ring-error/20"
        @click="emit('delete')"
      />
    </div>
  </Modal>
</template>
