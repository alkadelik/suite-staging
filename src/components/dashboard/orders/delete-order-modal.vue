<script setup>
import AppIcon from "~/components/common/app-icon.vue";
import AppButton from "~/components/common/app-button.vue";
import Modal from "~/components/common/modal.vue";
import OrderCard from "./order-card.vue";

defineProps({ modelValue: Boolean, loading: Boolean, order: Object });
const emit = defineEmits(["update:modelValue", "delete"]);
</script>

<template>
  <Modal
    :open="modelValue"
    title="Delete Order"
    size="md"
    centered
    @update:open="emit('update:modelValue', $event)"
  >
    <form
      class="flex flex-col items-center justify-center gap-2 text-center"
      @submit.prevent="emit('delete')"
    >
      <AppIcon name="Trash" class="text-error" :size="56" />
      <p class="text-base font-medium">Do you want to delete this order?</p>
      <p class="text-sm text-brand-400 mb-4">
        This will completely remove all records of this order
      </p>

      <div class="w-full text-left">
        <OrderCard :order="order" :show-actions="false" :show-items="false" />
      </div>

      <div class="grid grid-cols-2 gap-3 w-full">
        <AppButton
          label="Cancel"
          variant="outlined"
          class="border-error text-error w-full focus:ring-error/20"
          @click="emit('update:modelValue', false)"
        />
        <AppButton
          label="Delete Order"
          type="submit"
          :loading="loading"
          class="bg-error w-full focus:ring-error/20"
        />
      </div>
    </form>
  </Modal>
</template>
