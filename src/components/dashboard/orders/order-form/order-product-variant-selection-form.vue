<script setup>
import { computed, ref, watch } from "vue";
import AppButton from "~/components/common/app-button.vue";
import Dropdown from "~/components/common/dropdown.vue";
import SelectInput from "~/components/common/select-input.vue";
import TextAreaInput from "~/components/common/text-area-input.vue";
import TextInput from "~/components/common/text-input.vue";
import { formatNaira } from "~/utilities/formatNaira";
import OrderRemoveItemModal from "./order-remove-item-modal.vue";
import { keyPressNumberOnly, onInvalidSubmit } from "~/utilities/validations";
import Modal from "~/components/common/modal.vue";
import { Icon } from "@iconify/vue";
import { Form, Field } from "vee-validate";
import * as yup from "yup";
import orderProductVariantSelectionOnboarding from "./order-product-variant-selection-onboarding.vue";
import { useOnboardingStore } from "~/stores/onboarding";

const onboardingStore = useOnboardingStore();

const props = defineProps({
  selectedItems: { type: Array, default: () => [] },
  totalProductAmount: Number,
  totalItemsQuantity: Number,
});
const emit = defineEmits(["update:selectedItems", "prev", "next"]);

const activeItem = ref({});
const showPrice = ref(false);
const showDelete = ref(false);

const selectedOrderItems = ref([...props.selectedItems]);
const showNote = ref(Array(props.selectedItems.length).fill(false));
watch(selectedOrderItems, (val) => emit("update:selectedItems", val), { deep: true });

// update price based on variant selection
watch(
  selectedOrderItems,
  (items) => {
    items.forEach((item) => {
      if (item.has_variant && item.variants_options && item.sku && !item.price_locked) {
        const variantKeys = item.variants.split(",").map((v) => v.trim());
        const selectedOptions = variantKeys.map((key) => item.variants_options?.[key]?.value);

        const matchedSku = item.sku.find((sku) => {
          return selectedOptions.every((opt, index) => sku[`option${index + 1}`] === opt);
        });

        if (matchedSku) {
          item.price_sold = matchedSku.price;
        }
      }
    });
  },
  { deep: true },
);

// Duplicate an item with a new unique ID
const duplicateItem = (item) => {
  const index = selectedOrderItems.value.findIndex((x) => x.id === item.id);

  const newItem = JSON.parse(
    JSON.stringify({
      ...item,
      id: `${item.id}-${Date.now()}`,
      variants_options: {}, // Reset variant selections
      price_sold: item.original_price_sold || item.price_sold,
    }),
  );

  selectedOrderItems.value.splice(index + 1, 0, newItem);
};

// Remove an item from the order
const removeItem = (itemId) => {
  selectedOrderItems.value = selectedOrderItems.value.filter((item) => item.id !== itemId);
  showDelete.value = false;

  if (selectedOrderItems.value.length === 0) {
    emit("prev");
  }
};

// Update item quantity
const updateQuantity = (itemId, change) => {
  selectedOrderItems.value = selectedOrderItems.value.map((item) => {
    if (item.id === itemId) {
      const updatedQuantity = Number(item.quantity) + change;
      item.quantity = updatedQuantity;
    }
    return item;
  });
};

const menuItems = computed(() => {
  const activeIndex = selectedOrderItems.value.findIndex((p) => p.id === activeItem.value?.id);
  return [
    {
      label: "Edit sale price",
      icon: "carbon:ibm-data-product-exchange",
      action: () => (showPrice.value = true),
    },
    {
      label: `${showNote.value[activeIndex] ? "Hide" : "Add"} Note`,
      icon: "lets-icons:chat-plus-duotone",
      action: () => {
        if (activeIndex >= 0) showNote.value[activeIndex] = !showNote.value[activeIndex];
      },
    },
  ].filter(Boolean);
});

const onChangePrice = (updatedItem) => {
  const newPrice = Number(updatedItem.price_sold);
  const index = selectedOrderItems.value.findIndex((item) => item.id === updatedItem.id);
  if (index !== -1) {
    selectedOrderItems.value[index].price_sold = newPrice;
    selectedOrderItems.value[index].price_locked = true; // lock the price
  }
  showPrice.value = false;
};

const getVariantValidationSchema = (items) => {
  const shape = {};
  items.forEach((item) => {
    if (item.has_variant && item.variants.split(",").filter(Boolean).length) {
      const keys = item.variants.split(",").map((k) => k.trim());
      keys.forEach((key) => {
        shape[`item_${item.id}_${key}`] = yup.object().required(`Please select a ${key}`);
      });
    }
    shape[`quantity_${item.id}`] = yup
      .number()
      .typeError("Quantity must be a number")
      .required("Quantity is required")
      .min(1, "Must be at least 1")
      .max(getSelectedSkuQty(item), `Only ${getSelectedSkuQty(item)} in stock`);
  });
  return yup.object().shape(shape);
};

const getVariantKey = (item) => {
  if (!item.has_variant || !item.variants_options) return "";
  const variantKeys = item.variants?.split(",") || [];
  return variantKeys.map((key) => item.variants_options?.[key]?.value || "").join("|");
};

const getUniqueVariantOptions = (item, variant, opt) => {
  const tempOption = {
    ...item.variants_options,
    [variant]: { label: opt.label, value: opt.value },
  };
  const newKey = item.variants
    .split(",")
    .map((k) => tempOption[k]?.value || "")
    .join("|");

  return selectedOrderItems.value
    .filter((other) => other.id !== item.id)
    .every((other) => getVariantKey(other) !== newKey);
};

const getVariants = (item) => {
  return item.variants.split(",").filter(Boolean);
};

const getSkuPriceRange = (item) => {
  const prices = item.sku.map((sku) => sku.price);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  if (min === max) return formatNaira(min);
  return `${formatNaira(min)} - ${formatNaira(max)}`;
};

const getSelectedSkuQty = (item) => {
  const itemVariants = item.variants.split(",").filter(Boolean);
  if (!itemVariants.length) return item.total_stock;
  const selectedOptions = itemVariants.map((variant) => item.variants_options[variant]?.value);
  if (!selectedOptions.filter(Boolean).length) return item.total_stock;
  const matchedSku = item.sku.find((sku) => {
    return selectedOptions.every((opt, index) => sku[`option${index + 1}`] === opt);
  });
  item.original_price_sold = matchedSku ? matchedSku.price : item.price_sold;
  return matchedSku ? matchedSku.qty : item.total_stock;
};

const checkIfAllVariantsSelected = (item) => {
  const variantKeys = item.variants.split(",").filter(Boolean);
  return variantKeys.every((key) => item.variants_options[key]?.value);
};
</script>

<template>
  <div id="formScrollContainer">
    <Form
      v-slot="{ errors }"
      :validation-schema="getVariantValidationSchema(selectedOrderItems)"
      @submit="emit('next')"
      @invalid-submit="onInvalidSubmit"
    >
      <!-- onboarding items -->
      <order-product-variant-selection-onboarding
        :has-variants="getVariants(selectedOrderItems[0])?.length ? true : false"
        :show-modal="onboardingStore.createFirstOrder"
      />

      <div class="flex justify-between items-center mb-3">
        <h3 class="font-medium">All Items ({{ selectedOrderItems.length }})</h3>
      </div>

      <div class="space-y-4">
        <div
          v-for="(item, i) in selectedOrderItems"
          :key="item.id"
          class="bg-brand-50 border border-brand-200 p-3 rounded-xl"
        >
          <div class="flex gap-2.5">
            <img v-if="item.image" :src="item.image" class="h-12 w-12 rounded-lg object-cover" />
            <span v-else class="h-12 w-12 rounded-lg bg-brand-200 flex items-center justify-center">
              <Icon icon="uim:box" class="text-brand-500 h-8 w-8" />
            </span>
            <div class="text-sm flex-1 truncate">
              <h4 class="text-sm truncate mb-1">{{ item.product_name }}</h4>
              <span v-if="item.sku.length > 1 && !checkIfAllVariantsSelected(item)">
                {{ getSkuPriceRange(item) }}
              </span>
              <div v-else class="flex flex-row items-end gap-1">
                <span class="text-sm font-medium">
                  {{ formatNaira(item.price_sold) }}
                </span>
                <span
                  v-if="item.original_price_sold && item.original_price_sold !== item.price_sold"
                  class="line-through text-xs text-brand-300"
                >
                  {{ formatNaira(item.original_price_sold) }}
                </span>
              </div>
            </div>
            <div>
              <Dropdown :items="menuItems">
                <template #label>
                  <span class="flex" @click="activeItem = { ...item }">
                    <Icon icon="tabler:dots" class="h-4 w-4" />
                  </span>
                </template>
              </Dropdown>
            </div>
          </div>

          <hr class="border-brand-200 my-2" />

          <template v-if="getVariants(item).length">
            <div class="flex gap-2">
              <!-- TODO: Remove variants with empty quantity -->
              <!-- Already working: Quantities are based on SKU qty of selected variants -->
              <Field
                v-for="(variant, v) in getVariants(item)"
                :key="variant"
                v-slot="{ field, errors: fieldErrors }"
                :model-value="item.variants_options[variant]"
                validate-on-model-update
                :name="`item_${item.id}_${variant}`"
              >
                <SelectInput
                  v-bind="field"
                  v-model="item.variants_options[variant]"
                  :label="variant"
                  :name="`item_${item.id}_${variant}`"
                  class="flex-1"
                  :options="
                    item[`options${v + 1}`]
                      .split(',')
                      .map((x) => ({ label: x, value: x }))
                      // this prevents selecting the same variant option across different items
                      .filter((opt) => getUniqueVariantOptions(item, variant, opt))
                  "
                  dense
                  :error="fieldErrors[0]"
                  @update:model-value="() => (item.price_locked = false)"
                />
              </Field>
            </div>
          </template>

          <hr v-if="getVariants(item).length" class="border-brand-200 my-2" />

          <div>
            <div class="flex items-center justify-between gap-1">
              <div class="flex gap-2">
                <AppButton
                  icon="solar:trash-bin-trash-bold-duotone"
                  small
                  variant="text"
                  icon-class="!text-error h-6 w-6"
                  @click="
                    showDelete = true;
                    activeItem = item;
                  "
                />
                <AppButton
                  v-if="getVariants(item).length"
                  icon="solar:copy-bold-duotone"
                  small
                  variant="text"
                  icon-class="h-6 w-6"
                  @click="duplicateItem(item)"
                />
              </div>

              <div class="inline-flex gap-1 items-end">
                <AppButton
                  icon="mdi:minus"
                  smaller
                  variant="tonal"
                  :disabled="item.quantity < 2"
                  class="mb-6 me-1"
                  @click="updateQuantity(item.id, -1)"
                />
                <div>
                  <Field
                    v-slot="{ field, errors: fieldErrors }"
                    :model-value="item.quantity"
                    validate-on-model-update
                    validate-on-mount
                    :name="`quantity_${item.id}`"
                  >
                    <TextInput
                      v-bind="field"
                      v-model.number="item.quantity"
                      type="number"
                      dense
                      :name="`quantity_${item.id}`"
                      placeholder="0"
                      class="w-full max-w-32"
                      prefix="Qty: "
                      :label="`Subtotal: ${formatNaira(item.quantity * item.price_sold)}`"
                      :hint="`In stock: ${getSelectedSkuQty(item)}`"
                      :error="fieldErrors[0]"
                    />
                  </Field>
                </div>
                <AppButton
                  icon="mdi:plus"
                  smaller
                  variant="tonal"
                  :disabled="item.quantity === item.total_stock"
                  class="mb-6"
                  @click="updateQuantity(item.id, 1)"
                />
              </div>
            </div>
          </div>

          <TextAreaInput
            v-if="showNote[i] || item.note"
            v-model="item.note"
            placeholder="Leave a note about this item"
            class="mt-3"
          />
        </div>
      </div>

      <div class="py-8" />

      <div class="border-t py-2 mt-6 pb-14">
        <div class="bg-brand-100 border-t border-brand-200 fixed bottom-0 w-full p-2 -left-0 mt-4">
          <div class="flex justify-between text-sm py-2">
            <span class="text-brand-300">Total Qty: </span>
            <span class="font-semibold">{{ parseInt(totalItemsQuantity) }} items</span>
          </div>
          <div class="flex justify-between text-sm py-2">
            <span class="text-brand-300">Total Price: </span>
            <span class="font-semibold">
              {{ formatNaira(totalProductAmount, true) }}
            </span>
          </div>

          <div class="flex gap-2">
            <AppButton
              label="Back"
              icon="bi:arrow-left"
              class="w-1/3"
              variant="outlined"
              @click="emit('prev')"
            />

            <AppButton
              type="submit"
              label="Link Customer"
              icon="bi:arrow-right"
              class="w-2/3 flex-row-reverse"
              :class="{ 'opacity-50 hover:opacity-50': Object.keys(errors).length }"
            />
          </div>
        </div>
      </div>
    </Form>

    <Modal
      :open="showPrice"
      :title="`Edit Sale Price - ${activeItem.product_name}`"
      size="md"
      @update:open="showPrice = false"
    >
      <form class="flex flex-col gap-4">
        <p class="text-brand-400 text-sm">
          Original Price: {{ formatNaira(activeItem.original_price_sold) }}
        </p>

        <TextInput
          v-model="activeItem.price_sold"
          type="number"
          label="Price Sold"
          placeholder="e.g. 20500"
          required
          @keypress="keyPressNumberOnly"
        />

        <AppButton label="Edit Sale Price" class="w-full" @click="onChangePrice(activeItem)" />
      </form>
    </Modal>

    <OrderRemoveItemModal v-model="showDelete" :active-item="activeItem" @remove="removeItem" />
  </div>
</template>
