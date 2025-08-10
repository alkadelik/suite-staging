<script setup>
import { ref, watch } from "vue";
import { toast } from "vue3-toastify";
import AppButton from "~/components/common/app-button.vue";
import Modal from "~/components/common/modal.vue";
import TextInput from "~/components/common/text-input.vue";
import { useUpdateProfile } from "~/composables/api/auth";

const props = defineProps({ modelValue: Boolean, profile: Object });
const emit = defineEmits(["update:modelValue", "refresh"]);

const form = ref({ first_name: "", last_name: "" });

const { mutate: updateProfile, isPending } = useUpdateProfile();

watch(
  () => props.modelValue,
  () => {
    if (props.profile) {
      const { first_name, last_name } = props.profile;
      form.value = { first_name, last_name };
    }
  },
);

const onSubmit = () => {
  updateProfile(form.value, {
    onSuccess: () => {
      toast.success("Profile updated successfully");
      emit("refresh");
      emit("update:modelValue", false);
    },
  });
};
</script>

<template>
  <Modal
    :open="modelValue"
    title="Edit Profile Name"
    size="md"
    @update:open="emit('update:modelValue', $event)"
  >
    <form class="flex flex-col gap-4" @submit.prevent="onSubmit">
      <TextInput v-model="form.first_name" label="First Name" required />

      <TextInput v-model="form.last_name" label="Last Name" required />

      <AppButton type="submit" label="Save" :loading="isPending" class="w-full" />
    </form>
  </Modal>
</template>
