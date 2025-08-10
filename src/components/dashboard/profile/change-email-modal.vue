<script setup>
import { ref } from "vue";
import AppButton from "~/components/common/app-button.vue";
import Modal from "~/components/common/modal.vue";
import TextInput from "~/components/common/text-input.vue";

defineProps({ modelValue: Boolean, loading: Boolean });
const emit = defineEmits(["update:modelValue", "submit"]);

const form = ref({ old_email: "", new_email: "", password: "" });

const onSubmit = () => {
  emit("submit", form.value);
  emit("update:modelValue", false);
};
</script>

<template>
  <Modal
    :open="modelValue"
    title="Change Email"
    size="md"
    @update:open="emit('update:modelValue', $event)"
  >
    <form class="flex flex-col gap-4" @submit.prevent="onSubmit">
      <TextInput
        v-model="form.old_email"
        type="email"
        label="Current Email"
        placeholder="Enter email address"
        required
      />

      <TextInput
        v-model="form.new_email"
        type="email"
        label="New Email"
        placeholder="Enter email address"
        required
      />

      <TextInput
        v-model="form.password"
        type="password"
        label="Password"
        placeholder="Enter password"
        required
      />

      <AppButton type="submit" label="Save" :loading="loading" class="w-full" />
    </form>
  </Modal>
</template>
