<script setup>
import { watch, computed, ref } from "vue";
import AppButton from "~/components/common/app-button.vue";
import AlertBox from "~/components/common/alert-box.vue";
import TagsInput from "~/components/common/tags-input.vue";
import AppIcon from "~/components/common/app-icon.vue";
import ProductVariantSelectInput from "~/components/dashboard/inventory/product-form/product-variants-select-input.vue";

const props = defineProps({ modelValue: Object });
const emit = defineEmits(["update:modelValue", "next", "prev"]);

const form = computed({
  get: () => props.modelValue,
  set: (val) => emit("update:modelValue", val),
});

const variantExamples = ref([
  { label: "Size", value: "size" },
  { label: "Color", value: "color" },
  { label: "Weight", value: "weight" },
  { label: "Material", value: "material" },
  { label: "Style", value: "style" },
  { label: "Custom Variant", value: "custom_variant" },
]);

const filteredVariantExamples = computed(() => {
  const firstVariantName = form.value.variants[0]?.name?.trim().toLowerCase();
  return variantExamples.value.filter((opt) => {
    return opt.value === "custom_variant" || opt.value !== firstVariantName;
  });
});

watch(
  form,
  (newVal) => {
    emit("update:modelValue", newVal);
  },
  { deep: true },
);

const addVariant = () => {
  form.value.variants.push({ name: "", values: [] });
};

const removeVariant = (index) => {
  const updated = [...form.value.variants];
  updated.splice(index, 1);
  form.value.variants = updated;
};

const disableAddVariant = computed(() => {
  if (form.value.variants.length === 1) {
    return form.value.variants[0].values.length < 2;
  }
  if (form.value.variants.length === 2) {
    const [first, second] = form.value.variants;
    // Check for same name (case insensitive)
    if (
      first.name.trim().toLowerCase() !== "" &&
      second.name.trim().toLowerCase() !== "" &&
      first.name.trim().toLowerCase() === second.name.trim().toLowerCase()
    ) {
      return true;
    }
    return !(
      (first.values.length >= 2 && second.values.length >= 1) ||
      (second.values.length >= 2 && first.values.length >= 1)
    );
  }
  return false;
});
</script>

<template>
  <form class="space-y-4" @submit.prevent="emit('next')">
    <AlertBox
      label="Variants (Optional)"
      text="You can add product variants like sizes, colours, or weights — only if your product has them. This step is optional."
    />

    <p
      v-if="
        form.variants.length === 2 &&
        form.variants[0].name.trim().toLowerCase() !== '' &&
        form.variants[1].name.trim().toLowerCase() !== '' &&
        form.variants[0].name.trim().toLowerCase() === form.variants[1].name.trim().toLowerCase()
      "
      class="text-xs text-red-700 mt-1"
    >
      Your two variants cannot have the same name.
    </p>
    <p
      v-else-if="
        form.variants.length === 2 &&
        ((form.variants[0].values.length === 0 && form.variants[1].values.length === 0) ||
          (form.variants[0].values.length === 1 && form.variants[1].values.length === 0) ||
          (form.variants[1].values.length === 1 && form.variants[0].values.length === 0))
      "
      class="text-xs text-red-700 mt-1"
    >
      One of your variants should have at least two options while the other should have at least
      one.
    </p>
    <p
      v-else-if="form.variants.length === 2 && form.variants[1].name.trim() === ''"
      class="text-xs text-red-700 mt-1"
    >
      Please add a variant name.
    </p>
    <p
      v-else-if="
        form.variants.length === 2 &&
        form.variants[0].name.trim() !== '' &&
        form.variants[1].name.trim() !== '' &&
        ((form.variants[0].values.length >= 2 && form.variants[1].values.length === 0) ||
          (form.variants[1].values.length >= 2 && form.variants[0].values.length === 0))
      "
      class="text-xs text-red-700 mt-1"
    >
      Your variant should have at least one variant option.
    </p>
    <p
      v-else-if="
        form.variants.length === 2 &&
        form.variants[0].name.trim() !== '' &&
        form.variants[1].name.trim() !== '' &&
        form.variants[0].values.length < 2 &&
        form.variants[1].values.length < 2
      "
      class="text-xs text-red-700 mt-1"
    >
      One of your variants should have at least two variant options.
    </p>

    <div
      v-for="(variant, index) in form.variants"
      :key="`${variant.name}-${index}`"
      class="space-y-1"
    >
      <div class="flex gap-2 items-center">
        <ProductVariantSelectInput
          v-model="variant.name"
          label="Variant Name"
          :options="index === 1 ? filteredVariantExamples : variantExamples"
          :menu-direction="index === 1 ? 'up' : 'down'"
          placeholder="E.g. Size, Color etc"
          class="flex-1"
          value-prop="value"
          label-prop="label"
          @update:model-value="
            (val) => {
              // Add new variant name to examples if not already present and not empty
              const trimmed = val?.trim();
              if (
                trimmed &&
                !variantExamples.find((opt) => opt.value.toLowerCase() === trimmed.toLowerCase())
              ) {
                variantExamples.push({
                  label: trimmed.charAt(0).toUpperCase() + trimmed.slice(1),
                  value: trimmed.toLowerCase(),
                });
              }
            }
          "
        />
        <button
          v-if="form.variants.length > 1"
          type="button"
          class="text-error mt-3"
          @click="removeVariant(index)"
        >
          <AppIcon name="Trash" class="text-error" :size="32" />
        </button>
      </div>
      <TagsInput
        v-if="variant.name.trim() !== ''"
        v-model="variant.values"
        :placeholder="`Enter available ${variant.name || 'variant'}${variant.name && !variant.name.endsWith('s') ? 's' : ''}...`"
      />
      <p
        v-if="
          variant.name.trim() !== '' &&
          index === 0 &&
          variant.values.length < 2 &&
          form.variants.length === 1
        "
        class="text-xs text-red-700 mt-1"
      >
        You need to add at least two variant options.
      </p>
    </div>

    <AppButton
      v-if="form.variants.length < 2 && form.variants.every((x) => x.name && x.values.length)"
      type="button"
      variant="text"
      label="Add Another Variant"
      icon="lets-icons:add-square-duotone"
      icon-class="h-6 w-6"
      @click="addVariant"
    />

    <div class="py-7" />

    <div class="flex gap-2 fixed bottom-0 inset-x-0 p-2 bg-brand-50 z-10">
      <AppButton label="Back" variant="outlined" class="w-1/3" @click="emit('prev')" />
      <AppButton
        type="submit"
        :label="'Next: Price & Quantity'"
        :disabled="disableAddVariant"
        icon="bi:arrow-right"
        class="w-2/3 flex-row-reverse !gap-1"
      />
    </div>
  </form>
</template>
