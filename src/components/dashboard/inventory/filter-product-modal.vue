<script setup>
import { ref, watch } from "vue";
import AppButton from "~/components/common/app-button.vue";
import Modal from "~/components/common/modal.vue";
import RadioGroup from "~/components/common/radio-group.vue";
import TextInput from "~/components/common/text-input.vue";

const props = defineProps({
  modelValue: Boolean,
  loading: Boolean,
  reset: Boolean,
  isPopup: Boolean,
});
const emit = defineEmits(["update:modelValue", "submit"]);

const form = ref({ max_price: "", min_price: "", has_discount: "", has_variant: "" });

watch(
  () => props.reset,
  (v) => {
    if (v) onReset();
  },
);

const onSubmit = (e) => {
  e.preventDefault();
  emit("submit", form.value);
};

const onReset = () => {
  form.value = { max_price: "", min_price: "", has_discount: "", has_variant: "" };
};
</script>

<template>
  <Modal
    :open="modelValue"
    title="Filter Products"
    size="md"
    @update:open="emit('update:modelValue', $event)"
  >
    <form class="flex flex-col gap-4" @submit="onSubmit">
      <div class="grid grid-cols-2 gap-2">
        <TextInput
          v-model="form.min_price"
          type="number"
          label="Min. Price (NGN)"
          placeholder="e.g. 5000"
        />
        <TextInput
          v-model="form.max_price"
          type="number"
          label="Max. Price (NGN)"
          placeholder="e.g. 5000"
        />
      </div>

      <RadioGroup
        v-if="!isPopup"
        v-model="form.has_discount"
        label="Discount"
        :options="[
          { label: 'Has Discount', value: true },
          { label: 'No Discount', value: false },
        ]"
      />

      <RadioGroup
        v-model="form.has_variant"
        label="Variant"
        :options="[
          { label: 'Has Variant', value: true },
          { label: 'No Variant', value: false },
        ]"
      />

      <div class="flex gap-1">
        <AppButton variant="tonal" label="Reset" @click="onReset" />
        <AppButton type="submit" label="Filter Products" :loading="loading" class="w-full" />
      </div>
    </form>
  </Modal>
</template>
