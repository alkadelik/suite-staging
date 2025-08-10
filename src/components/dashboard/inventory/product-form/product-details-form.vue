<script setup>
import { ref, watch, computed } from "vue";
import TextInput from "~/components/common/text-input.vue";
import TextAreaInput from "~/components/common/text-area-input.vue";
import AppButton from "~/components/common/app-button.vue";
import Checkbox from "~/components/common/checkbox.vue";
import SelectInput from "~/components/common/select-input.vue";
import { PRODUCT_DIMENSIONS } from "~/constants/product";

const props = defineProps({
  modelValue: Object,
  hasVariant: Boolean,
  buttonText: String,
  isEditing: Boolean,
});
const emit = defineEmits(["update:modelValue", "next", "update:hasVariant"]);

const form = computed({
  get: () => props.modelValue,
  set: (val) => emit("update:modelValue", val),
});

const hasVar = ref(props.hasVariant);

watch(
  form,
  (newVal) => {
    emit("update:modelValue", newVal);
  },
  { deep: true },
);

watch(
  () => form.value.dimensions,
  (newDimensions) => {
    if (newDimensions) {
      form.value.unit_height = newDimensions.height;
      form.value.unit_length = newDimensions.depth;
      form.value.unit_width = newDimensions.width;
      form.value.unit_weight = newDimensions.max_weight;
    }
  },
  { immediate: true },
);

watch(hasVar, (newVal) => {
  emit("update:hasVariant", newVal);
});
</script>

<template>
  <form class="space-y-4" @submit.prevent="emit('next')">
    <TextInput
      v-model="form.product_name"
      label="Product Name"
      placeholder="e.g. Derby Shoes"
      required
    />

    <TextAreaInput
      v-model="form.description"
      label="Description"
      rows="3"
      placeholder="Enter product details..."
    />

    <SelectInput
      v-model="form.dimensions"
      label="Weight"
      :options="PRODUCT_DIMENSIONS"
      required
      menu-direction="up"
    >
      <template #label="{ item }">
        <span>
          <span class="font-semibold">{{ item.shortLabel }}</span>
          <span class="font-normal"> ({{ item.range }}) </span> —
          <span class="font-light text-brand-300">{{ item.examples }}</span>
        </span>
      </template>
    </SelectInput>

    <div v-if="form.unit_weight" class="bg-white border border-brand-200 rounded-lg p-2.5 px-3">
      <h4 class="text-sm font-medium mb-1">Product Dimensions</h4>
      <p class="text-brand-300 text-sm mb-3">
        These are estimated dimensions based on the weight you selected. You can update them if you
        know the exact dimensions of your product.
      </p>
      <div class="grid grid-cols-3 gap-2">
        <TextInput
          v-model="form.unit_height"
          type="number"
          label="Height (cm)"
          placeholder="40.0"
          required
        />
        <TextInput
          v-model="form.unit_length"
          type="number"
          label="Length (cm)"
          placeholder="40.0"
          required
        />
        <TextInput
          v-model="form.unit_width"
          type="number"
          label="Width (cm)"
          placeholder="40.0"
          required
        />
      </div>
    </div>

    <Checkbox
      v-if="!props.isEditing"
      :model-value="hasVar"
      label="Does this product have variants e.g. different sizes, colours, fragrances, etc?"
      :label-class="'text-sm text-gray-700'"
      :class="'mb-12'"
      :disabled="props.isEditing"
      @update:model-value="(checked) => (hasVar = checked)"
    />

    <div class="py-6" />

    <div class="fixed bottom-0 inset-x-0 p-2 bg-brand-50 z-10">
      <AppButton
        type="submit"
        :label="props.buttonText"
        icon="bi:arrow-right"
        class="w-full flex-row-reverse gap-4"
      />
    </div>
  </form>
</template>
