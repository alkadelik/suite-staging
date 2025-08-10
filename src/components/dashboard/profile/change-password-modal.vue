<script setup>
import { ref, computed, watch } from "vue";
import { toast } from "vue3-toastify";
import AppButton from "~/components/common/app-button.vue";
import Modal from "~/components/common/modal.vue";
import TextInput from "~/components/common/text-input.vue";
import { useChangePasswordApi } from "~/composables/api/auth";
import { useAuthStore } from "~/stores/auth";

defineProps({ modelValue: Boolean });
const emit = defineEmits(["update:modelValue", "submit"]);

const form = ref({
  old_password: "",
  new_password: "",
  confirm_password: "",
});

const touched = ref({
  old_password: false,
  new_password: false,
  confirm_password: false,
});

const errors = ref({
  old_password: "",
  new_password: "",
  confirm_password: "",
});

const { logout } = useAuthStore();
const { mutate: changePassword, isPending } = useChangePasswordApi();

const validate = () => {
  errors.value.old_password = "";
  errors.value.new_password = "";
  errors.value.confirm_password = "";

  if (!form.value.old_password) {
    errors.value.old_password = "Current password is required.";
  }

  if (!form.value.new_password) {
    errors.value.new_password = "New password is required.";
  } else if (form.value.old_password === form.value.new_password) {
    errors.value.new_password = "New password must be different from current.";
  }

  if (!form.value.confirm_password) {
    errors.value.confirm_password = "Please confirm your new password.";
  } else if (form.value.new_password !== form.value.confirm_password) {
    errors.value.confirm_password = "Passwords do not match.";
  }
};

watch(form, validate, { deep: true });

const isFormValid = computed(() => {
  return (
    form.value.old_password &&
    form.value.new_password &&
    form.value.confirm_password &&
    form.value.old_password !== form.value.new_password &&
    form.value.new_password === form.value.confirm_password
  );
});

const onInput = (field) => {
  touched.value[field] = true;
};

const onSubmit = () => {
  if (!isFormValid.value) return;
  changePassword(
    {
      old_password: form.value.old_password,
      new_password: form.value.new_password,
    },
    {
      onSuccess: () => {
        toast.success("Password changed successfully.");
        logout();
        emit("update:modelValue", false);
      },
    },
  );
};
</script>

<template>
  <Modal
    :open="modelValue"
    title="Change Password"
    size="md"
    @update:open="emit('update:modelValue', $event)"
  >
    <form class="flex flex-col gap-4" @submit.prevent="onSubmit">
      <div>
        <TextInput
          v-model="form.old_password"
          type="password"
          label="Current Password"
          placeholder="Enter password"
          required
          :error="touched.old_password ? errors.old_password : ''"
          @input="onInput('old_password')"
        />
      </div>

      <div>
        <TextInput
          v-model="form.new_password"
          type="password"
          label="New Password"
          placeholder="Enter password"
          required
          :error="touched.new_password ? errors.new_password : ''"
          @input="onInput('new_password')"
        />
      </div>

      <div>
        <TextInput
          v-model="form.confirm_password"
          type="password"
          label="Confirm New Password"
          placeholder="Enter password"
          required
          :error="touched.confirm_password ? errors.confirm_password : ''"
          @input="onInput('confirm_password')"
        />
      </div>

      <AppButton
        type="submit"
        label="Save"
        :loading="isPending"
        :disabled="!isFormValid"
        class="w-full"
      />
    </form>
  </Modal>
</template>
