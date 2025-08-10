<script setup>
import Modal from "~/components/common/modal.vue";
import TextInput from "../common/text-input.vue";
import AppButton from "../common/app-button.vue";
import { computed } from "vue";
import GooglePlacesAutoComplete from "../common/google-places-auto-complete.vue";

const props = defineProps({
  modelValue: Boolean,
  loading: Boolean,
  form: Object,
});
const emit = defineEmits(["update:modelValue", "update:form", "submit"]);
const form = computed({
  get: () => props.form,
  set: (val) => emit("update:form", val),
});
const handleSubmit = () => {
  emit("submit");
};
const isIncomplete = computed(
  () => form.value.address === "" && form.value.city === "" && form.value.state === "",
);
</script>

<template>
  <Modal :open="modelValue" size="md" @update:open="emit('update:modelValue', $event)">
    <h3 class="text-2xl font-semibold text-brand-600 mb-1 mt-3">Configure Pick up</h3>
    <p class="text-brand-600 text-sm mb-4">How will you deliver orders?</p>
    <form class="flex flex-col gap-3 mb-5" @submit.prevent="handleSubmit">
      <GooglePlacesAutoComplete
        v-model="form.address"
        label="Address Line"
        @selected="
          (v) => {
            console.log('Selected address:', v);
          }
        "
      />
      <!-- <TextInput
        v-model="form.address"
        label="Address Line"
        placeholder="e.g Ikeja, GRA"
        required
      /> -->
      <TextInput v-model="form.city" label="City" placeholder="e.g Ikeja, GRA" required />
      <TextInput v-model="form.state" label="State" placeholder="e.g Ikeja, GRA" required />
      <div class="flex gap-3 mt-3">
        <AppButton
          label="Save Address"
          type="submit"
          class="flex-1"
          :disabled="isIncomplete || loading"
          :loading="loading"
        />
      </div>
    </form>
  </Modal>
</template>
