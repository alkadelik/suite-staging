<script setup>
import { ref } from "vue";
import { toast } from "vue3-toastify";
import AppButton from "~/components/common/app-button.vue";
import Modal from "~/components/common/modal.vue";
import SelectInput from "~/components/common/select-input.vue";
import TextInput from "~/components/common/text-input.vue";
import { useInviteStaff } from "~/composables/api/staff-roles";

defineProps({
  modelValue: Boolean,
  id: [String, Number],
  roles: { type: Array, default: () => [] },
});
const emit = defineEmits(["update:modelValue", "refetch"]);

const form = ref({
  email: "",
  role: { label: "", value: "" },
});

const { mutate: inviteStaff, isPending: isInviting } = useInviteStaff();

const onSubmit = () => {
  inviteStaff(
    { ...form.value, role: form.value.role.value },
    {
      onSuccess: () => {
        toast.success("Staff invited successfully");
        emit("refetch");
      },
    },
  );
};
</script>

<template>
  <Modal
    :open="modelValue"
    title="Invite User"
    size="md"
    centered
    @update:open="emit('update:modelValue', $event)"
  >
    <form class="flex flex-col gap-4" @submit.prevent="onSubmit">
      <SelectInput
        v-model="form.role"
        label="Choose Role"
        :options="roles.map((v) => ({ label: v, value: v }))"
        required
      />

      <TextInput v-model="form.email" type="email" label="Email" required />

      <AppButton type="submit" label="Invite Staff" :loading="isInviting" class="w-full" />
    </form>
  </Modal>
</template>
