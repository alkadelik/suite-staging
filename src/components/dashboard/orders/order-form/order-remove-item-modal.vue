<script setup>
import AppIcon from "~/components/common/app-icon.vue";
import AppButton from "~/components/common/app-button.vue";
import Modal from "~/components/common/modal.vue";

defineProps({
  modelValue: Boolean,
  activeItem: { type: Object, default: () => ({}) },
  loading: Boolean,
});
const emit = defineEmits(["update:modelValue", "remove"]);
</script>

<template>
  <Modal
    :open="modelValue"
    title="Remove Item"
    centered
    @update:open="emit('update:modelValue', $event)"
  >
    <div class="flex flex-col items-center justify-center gap-2 text-center">
      <AppIcon name="Trash" class="text-error" :size="56" />
      <p class="text-base font-medium">Do you want to remove this item?</p>
      <p class="text-sm text-brand-400">
        This action will remove <b>{{ activeItem.product_name?.toUpperCase() }}</b> from the cart.
      </p>
      <div class="grid grid-cols-2 gap-3 w-full mt-4">
        <AppButton
          label="Cancel"
          variant="outlined"
          class="border-error text-error w-full focus:ring-error/20"
          @click="emit('update:modelValue', false)"
        />
        <AppButton
          label="Remove Item"
          class="bg-error w-full focus:ring-error/20"
          @click="emit('remove', activeItem?.id)"
        />
      </div>
    </div>
  </Modal>
</template>
