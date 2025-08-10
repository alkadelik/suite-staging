<script setup>
import AppButton from "~/components/common/app-button.vue";
import Modal from "~/components/common/modal.vue";
import { useDeleteBankAccount } from "~/composables/api/business";
import { toast } from "vue3-toastify";
import AppIcon from "~/components/common/app-icon.vue";

const props = defineProps({
  modelValue: Boolean,
  account: { type: Object, default: () => ({}) },
});
const emit = defineEmits(["update:modelValue", "refresh"]);

const { mutate: deleteBankAccount, isPending } = useDeleteBankAccount();

const handleDelete = () => {
  deleteBankAccount(props.account?.id, {
    onSuccess: () => {
      toast.success("Bank DELETED Successfully");
      emit("refresh");
      emit("update:modelValue", false);
    },
  });
};
</script>

<template>
  <Modal
    :open="modelValue"
    title="Delete Bank Account"
    size="md"
    centered
    @update:open="emit('update:modelValue', $event)"
  >
    <div class="flex flex-col items-center justify-center gap-2 text-center">
      <AppIcon name="Trash" class="text-error" :size="56" />
      <p class="text-base font-medium">Are you sure you want to delete this bank account?</p>
      <p class="text-sm text-brand-400 mb-4">
        This action is permanent and will remove all records of this bank account. You will need to
        add a new account to continue receiving settlements.
      </p>

      <div class="grid grid-cols-2 gap-3 w-full mt-4">
        <AppButton
          label="Cancel"
          variant="outlined"
          class="border-error text-error w-full focus:ring-error/20"
          @click="emit('update:modelValue', false)"
        />
        <AppButton
          label="Yes, Delete"
          :loading="isPending"
          class="bg-error w-full focus:ring-error/20"
          @click="handleDelete"
        />
      </div>
    </div>
  </Modal>
</template>
