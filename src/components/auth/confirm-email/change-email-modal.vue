<script setup>
import Modal from "~/components/common/modal.vue";
import TextInput from "~/components/common/text-input.vue";
import { reactive } from "vue";
import AppButton from "~/components/common/app-button.vue";
import { useChangeEmail } from "~/composables/api/auth";
import { toast } from "vue3-toastify";
import { useAuthStore } from "~/stores/auth";

defineProps({ modelValue: Boolean, loading: Boolean, document: String, activeId: Number });
const emit = defineEmits(["update:modelValue", "emailChanged"]);

const { mutate: changeEmail, isPending } = useChangeEmail();
const authStore = useAuthStore();

const form = reactive({
  new_email: "",
});
const handleSubmit = () => {
  changeEmail(form, {
    onSuccess: () => {
      emit("emailChanged", form.new_email);
      toast.success("Email changed successfully");
      emit("update:modelValue", false);
      authStore.setUserEmail(form.new_email);
    },
    onError: (error) => {
      const message = error?.response?.data?.message || "Unable to change email. Please try again";
      toast.error(message);
    },
  });
};
</script>

<template>
  <Modal
    :open="modelValue"
    title="Change Email"
    size="md"
    @update:open="emit('update:modelValue', $event)"
  >
    <form class="flex flex-col gap-3 mb-5" @submit.prevent="handleSubmit">
      <TextInput v-model="form.new_email" label="New Email" placeholder="e.g leyyow@gmail.com" />
      <div class="flex gap-3 mt-3">
        <!-- <AppButton label="Cancel" class="w-2/5" variant="outlined" /> -->
        <AppButton label="Change Email" type="submit" class="flex-1" :loading="isPending" />
      </div>
    </form>
  </Modal>
</template>
