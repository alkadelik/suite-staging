<script setup>
import { ref, watch } from "vue";
import { toast } from "vue3-toastify";
import AppButton from "~/components/common/app-button.vue";
import Modal from "~/components/common/modal.vue";
import SelectInput from "~/components/common/select-input.vue";
import TextInput from "~/components/common/text-input.vue";
import { useCreateProduct } from "~/composables/api/sales/inventory";
import { PRODUCT_DIMENSIONS } from "~/constants/product";
import { useSalesStore } from "~/stores/sales";
import { keyPressNumberOnly } from "~/utilities/validations";

defineProps({ modelValue: Boolean });
const emit = defineEmits(["update:modelValue", "submit"]);

const form = ref({
  product_name: "",
  total_stock: null,
  price: null,
  dimensions: null,
  unit_height: null,
  unit_length: null,
  unit_width: null,
  unit_weight: null,
});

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

const salesStore = useSalesStore();
const { mutate: createProduct, isPending } = useCreateProduct();

const onSubmit = () => {
  const payload = {
    product_name: form.value.product_name,
    description: "",
    price: Number(form.value.price.replace(/[^0-9]/g, "")),
    total_stock: parseInt(form.value.total_stock),
    has_variant: false,
    strict_stock_count: true,
    // dimensions
    unit_weight: form.value.unit_weight,
    unit_height: form.value.unit_height,
    unit_length: form.value.unit_length,
    unit_width: form.value.unit_width,
    // sku
    sku: [
      {
        option1: "",
        option2: "",
        option3: "",
        has_discount: false,
        sku_discount: "",
        sku_discount_type: "0",
        price: Number(form.value.price.replace(/[^0-9]/g, "")),
        qty: parseInt(form.value.total_stock),
      },
    ],
  };

  createProduct(payload, {
    onSuccess: (res) => {
      salesStore.setLatestProduct({ id: res.data.id, timestamp: Date.now() });
      toast.success(`Product: ${payload.product_name} created successfully`);
      emit("submit", res.data);
      emit("update:modelValue", false);
    },
  });
};
</script>

<template>
  <Modal
    :open="modelValue"
    title="Add New Product"
    size="md"
    @update:open="emit('update:modelValue', $event)"
  >
    <form class="flex flex-col gap-4" @submit.prevent="onSubmit">
      <TextInput
        v-model="form.product_name"
        label="Product Name"
        placeholder="e.g. Derby Shoes"
        required
      />

      <TextInput
        v-model="form.price"
        label="Price"
        placeholder="e.g. 20500"
        required
        @input="
          (e) => {
            const val = e.target.value.replace(/[^0-9]/g, '');
            form.price = Number(val).toLocaleString();
          }
        "
        @keypress="keyPressNumberOnly"
      />

      <TextInput
        v-model="form.total_stock"
        type="number"
        label="Total Stock"
        placeholder="e.g. 50"
        required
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
          These are estimated dimensions based on the weight you selected. You can update them if
          you know the exact dimensions of your product.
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

      <AppButton type="submit" label="Create Product" :loading="isPending" class="w-full" />
    </form>
  </Modal>
</template>
