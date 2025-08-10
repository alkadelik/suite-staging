<script setup>
import Modal from "~/components/common/modal.vue";
import FileUploadInput from "../common/file-upload-input.vue";
import TextInput from "../common/text-input.vue";
import { computed } from "vue";
import AppButton from "../common/app-button.vue";

const props = defineProps({
  modelValue: Boolean,
  loading: Boolean,
  document: String,
  activeId: Number,
  form: Object,
});
const emit = defineEmits(["update:modelValue", "submitted", "update:form"]);
const form = computed({
  get: () => props.form,
  set: (val) => emit("update:form", val),
});
const ninError = computed(() => {
  const nin = form.value.nin;
  if (!nin) return "NIN is required";
  if (nin.length !== 11) return "NIN must be exactly 11 digits";
  return "";
});
const handleSubmit = () => {
  emit("submitted", props.activeId);
};
</script>

<template>
  <Modal
    :open="modelValue"
    :title="`Upload ${document}`"
    size="md"
    @update:open="emit('update:modelValue', $event)"
  >
    <form class="flex flex-col gap-3 mb-5" @submit.prevent="handleSubmit">
      <FileUploadInput v-model="form.photo_id" :label="`Upload ${document}`" />
      <TextInput
        v-model="form.nin"
        label="ID number"
        :error="ninError"
        placeholder="e.g 4788848788"
        maxlength="11"
        required
        @input="form.nin = form.nin.slice(0, 11)"
      />
      <div class="flex gap-3 mt-3">
        <AppButton
          label="Cancel"
          class="w-2/5"
          variant="outlined"
          @click="$emit('update:modelValue', false)"
        />
        <AppButton
          label="Upload"
          type="submit"
          :disabled="ninError !== '' || !form.photo_id"
          class="flex-1"
        />
      </div>
    </form>
  </Modal>
</template>
