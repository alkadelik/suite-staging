<script setup>
import AppButton from "~/components/common/app-button.vue";
import AlertBox from "~/components/common/alert-box.vue";
import Chip from "~/components/common/chip.vue";
import { Icon } from "@iconify/vue";
import { computed, onMounted } from "vue";
import { formatNaira } from "~/utilities/formatNaira";

const props = defineProps({
  form: Object,
  variantCombinations: Array,
  imagePreviews: Array,
  loading: Boolean,
});
const emit = defineEmits(["prev", "submit"]);

const getPriceRange = computed(() => {
  if (props.variantCombinations.length > 1) {
    const prices = props.variantCombinations.map((combo) => combo.price.replace(/,/g, ""));
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    if (min === max) return formatNaira(min);
    return `${formatNaira(min)} - ${formatNaira(max)}`;
  } else {
    return formatNaira((props.form.price || "0").replace(/,/g, ""));
  }
});

const DETAILS = computed(() => ({
  Name: props.form.product_name,
  Price: getPriceRange.value,
  "Total Stock": props.form.total_stock,
  Weight: props.form.dimensions.label,
  Dimensions: `H-${props.form.unit_height}cm, L-${props.form.unit_length}cm, W-${props.form.unit_width}cm`,
  Description: props.form.description,
}));

onMounted(() => {
  console.log(props.form);
});
</script>

<template>
  <div>
    <AlertBox label="Final Step" text="Review your product details before submission." />

    <div class="mt-4">
      <div class="flex justify-center items-end gap-1 mb-2">
        <img
          v-for="(item, v) in imagePreviews.filter(Boolean)"
          :key="v"
          :src="item"
          :class="[
            v ? 'h-12 w-12' : 'h-16 w-16',
            'rounded-lg bg-brand-50 border border-brand-200 object-cover',
          ]"
        />
      </div>

      <div
        v-for="[key, value] in Object.entries(DETAILS)"
        :key="key"
        class="flex justify-between gap-2 py-1.5 text-sm"
        :class="key === 'Description' ? 'items-start' : 'items-center'"
      >
        <div class="inline-flex gap-2 text-brand-400 items-center capitalize">
          <Icon icon="uim:box" class="h-5 w-5 text-brand-300" />
          <p>{{ key.replace("_", " ") }}</p>
        </div>
        <span class="font-medium text-right">
          <span v-if="key === 'price'">&#8358;</span>
          {{ value?.value || value || "--" }}
        </span>
      </div>

      <div class="bg-brand-50 border border-brand-200 rounded-lg p-2.5 px-3 mt-4">
        <h4 class="text-sm mb-1 font-medium">
          Product Variants ({{ variantCombinations.length }})
        </h4>

        <template v-if="variantCombinations.length > 1">
          <p class="text-brand-600 text-sm capitalize mb-1 flex flex-wrap gap-1">
            <Chip v-for="x in form.variants" :key="x" :label="x.name" dense />
          </p>

          <div class="grid grid-cols-8 text-sm bg-brand-100 font-medium mt-2">
            <div class="px-2 py-2 col-span-3">Name</div>
            <div class="px-2 py-2 col-span-2">Quantity</div>
            <div class="px-2 py-2 col-span-3">Price</div>
          </div>
          <div
            v-for="(combo, index) in variantCombinations"
            :key="index"
            class="grid grid-cols-8 border-b border-brand-200 last:border-0 text-sm items-center"
          >
            <div class="px-2 py-2 col-span-3 text-sm capitalize">{{ combo.name }}</div>
            <div class="px-2 py-2 col-span-2 text-center">
              {{ combo.quantity || 0 }}
            </div>
            <div class="px-2 py-2 col-span-3">
              &#8358;
              {{ combo.price }}
            </div>
          </div>
        </template>

        <div v-else class="text-center py-4 text-sm mb-4">No variant selected for this product</div>
      </div>

      <div class="py-8" />
    </div>

    <div class="flex gap-2 mt-4 fixed bottom-0 inset-x-0 p-2 bg-brand-50 z-10">
      <AppButton label="Back" variant="outlined" class="w-1/3" @click="emit('prev')" />
      <AppButton
        :label="'Submit Product'"
        class="w-2/3"
        :loading="loading"
        @click="emit('submit')"
      />
    </div>
  </div>
</template>
