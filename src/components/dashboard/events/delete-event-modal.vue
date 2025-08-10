<script setup>
import { toast } from "vue3-toastify";
import AppButton from "~/components/common/app-button.vue";
import Modal from "~/components/common/modal.vue";
import { useDeletePopupEvent } from "~/composables/api/events";
import EventCard from "./event-card.vue";
import AppIcon from "~/components/common/app-icon.vue";

const props = defineProps({
  modelValue: Boolean,
  popupEvent: { type: Object, default: () => ({}) },
});
const emit = defineEmits(["update:modelValue", "refresh"]);

const { mutate: deletePopupEvent, isPending } = useDeletePopupEvent();

const onDelete = () => {
  deletePopupEvent(props.popupEvent.id, {
    onSuccess: () => {
      toast.success("PopUp deleted successfully");
      emit("refresh");
      emit("update:modelValue", false);
    },
  });
};
</script>

<template>
  <Modal
    :open="modelValue"
    title="Delete PopUp"
    size="md"
    centered
    @update:open="emit('update:modelValue', $event)"
  >
    <div class="flex flex-col items-center justify-center gap-2 text-center">
      <AppIcon name="Trash" class="text-error" :size="56" />
      <p class="text-base font-medium">Do you want to delete this popup?</p>
      <p class="text-sm text-brand-400">
        This popup will be entirely removed from the list, and all its information will be erased.
      </p>

      <div class="w-full">
        <EventCard :event="popupEvent" :show-actions="false" />
      </div>

      <div class="grid grid-cols-2 gap-3 w-full mt-4">
        <AppButton
          label="No, Cancel"
          variant="outlined"
          @click="emit('update:modelValue', false)"
        />
        <AppButton
          label="Yes, Delete"
          :loading="isPending"
          class="bg-error w-full focus:ring-error/20"
          @click="onDelete"
        />
      </div>
    </div>
  </Modal>
</template>
