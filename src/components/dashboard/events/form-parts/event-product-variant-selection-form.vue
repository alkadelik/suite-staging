<script setup>
import { computed, ref } from "vue";
import AppButton from "~/components/common/app-button.vue";
import { formatNaira } from "~/utilities/formatNaira";
import ConfirmRemoveModal from "../confirm-remove-modal.vue";
import TextInput from "~/components/common/text-input.vue";
import { keyPressNumberOnly } from "~/utilities/validations";
import Modal from "~/components/common/modal.vue";
import Dropdown from "~/components/common/dropdown.vue";
import { Icon } from "@iconify/vue";
import Checkbox from "~/components/common/checkbox.vue";
import { toast } from "vue3-toastify";
import { pluralize } from "~/utilities/pluralize";
import { getProdSkuQty } from "~/utilities/products";

const props = defineProps({
  loading: Boolean,
  modelValue: { type: Array, default: () => [] },
  originalSelectionIds: { type: Array, default: () => [] },
  isUpdate: { type: Boolean, default: false },
});

const emit = defineEmits(["update:modelValue", "prev", "next", "updateVariant"]);

const selectedProducts = computed({
  get: () => props.modelValue,
  set: (val) => emit("update:modelValue", val),
});

const removeItem = (itemId) => {
  selectedProducts.value = selectedProducts.value.filter((item) => item.id !== itemId);
  showDelete.value = false;
};

const updateQuantity = (itemId, change, replace = false) => {
  selectedProducts.value = selectedProducts.value.map((item) =>
    item.id === itemId
      ? { ...item, quantity: replace ? change : Number(item.quantity) + change }
      : item,
  );
};

const updateVariantQuantity = (itemId, skuId, value) => {
  emit("updateVariant", { itemId, skuId, field: "event_qty", value: Number(value) });
};

const updateVariantPrice = (itemId, skuId, value) => {
  emit("updateVariant", { itemId, skuId, field: "event_price", value: Number(value) });
};

const totalProductAmount = computed(() =>
  selectedProducts.value
    .filter((item) => !props.originalSelectionIds.includes(item.id))
    .reduce((sum, item) => {
      if (item.has_variant && Array.isArray(item.sku)) {
        return (
          sum +
          item.sku
            .filter((sku) => item.selected_skus?.includes(sku.sku))
            .reduce((skuSum, sku) => {
              return skuSum + (Number(sku.event_price) || 0) * (Number(sku.event_qty) || 0);
            }, 0)
        );
      } else {
        return sum + (Number(item.price_sold) || 0) * (Number(item.quantity) || 1);
      }
    }, 0),
);

const totalItemsQuantity = computed(() =>
  selectedProducts.value
    .filter((item) => !props.originalSelectionIds.includes(item.id))
    .reduce((acc, item) => {
      if (item.has_variant && Array.isArray(item.sku)) {
        return (
          acc +
          item.sku
            .filter((sku) => item.selected_skus?.includes(sku.sku))
            .reduce((skuAcc, sku) => skuAcc + Number(sku.event_qty || 0), 0)
        );
      } else {
        return acc + Number(item.quantity || 0);
      }
    }, 0),
);

const removeColon = (str, capitalize = true) => {
  const finalStr = str?.includes(":") ? str.split(":")[1].trim() : str?.trim();
  return capitalize ? finalStr : finalStr.replace(/\b\w/g, (char) => char.toUpperCase());
};

const getComboName = (sku) =>
  removeColon(sku.option1) + (sku.option2 ? " / " + removeColon(sku.option2) : "");

const showPrice = ref(false);
const showDelete = ref(false);
const expandView = ref({});
const activeItem = ref({});

const menuItems = computed(() => {
  return [
    activeItem.value.has_variant
      ? {
          label: expandView.value[activeItem.value.id] ? "Collapse view" : "Expand view",
          icon: "mdi:eye",
          action: () =>
            (expandView.value[activeItem.value.id] = !expandView.value[activeItem.value.id]),
        }
      : {
          label: "Edit sale price",
          icon: "carbon:ibm-data-product-exchange",
          action: () => (showPrice.value = true),
        },
    {
      label: "Remove Item",
      icon: "solar:trash-bin-trash-bold-duotone",
      action: () => (showDelete.value = true),
    },
  ].filter(Boolean);
});

const onChangePrice = (currItem) => {
  selectedProducts.value = selectedProducts.value.map((item) =>
    item.id === currItem.id
      ? { ...item, price_sold: Number(currItem.price_sold.replace(/[^0-9]/g, "")) }
      : item,
  );
  showPrice.value = false;
};

const toggleSelection = (item, sku) => {
  const updated = selectedProducts.value.map((prod) => {
    if (prod.id !== item.id) return prod;

    const selected = Array.isArray(prod.selected_skus) ? [...prod.selected_skus] : [];

    const updatedSkus = selected.includes(sku)
      ? selected.filter((x) => x !== sku)
      : [...selected, sku];

    return { ...prod, selected_skus: updatedSkus };
  });

  selectedProducts.value = updated;
};

const toggleMarkAll = (item) => {
  const updated = selectedProducts.value.map((prod) => {
    if (prod.id !== item.id) return prod;

    const allSkus = prod.sku.map((x) => (x.qty ? x.sku : null)).filter(Boolean);
    const allMarked = allSkus.every((sku) => prod.selected_skus?.includes(sku));
    const newSelected = allMarked ? [] : allSkus;

    return { ...prod, selected_skus: newSelected };
  });

  selectedProducts.value = updated;
};

const onNext = () => {
  const invalidProduct = selectedProducts.value.find(
    (item) =>
      item.has_variant &&
      item.sku.length > 0 &&
      !item.sku.some((sku) => item.selected_skus?.includes(sku.sku)),
  );

  if (invalidProduct) {
    toast.info(
      `Please select at least one variant for the product: ${invalidProduct.product_name}`,
    );
    return;
  }

  emit("next");
};
</script>

<template>
  <div>
    <form @submit.prevent="onNext">
      <div class="flex justify-between items-center mb-3">
        <h3 class="font-medium">Selected Items ({{ selectedProducts.length }})</h3>
      </div>

      <div class="space-y-4">
        <div
          v-for="item in selectedProducts"
          :key="item.id"
          class="bg-brand-50 border border-brand-200 p-3 rounded-xl"
          :class="{ 'opacity-60': originalSelectionIds.includes(item.id) }"
        >
          <div
            class="flex gap-2.5"
            @click.stop="
              () => {
                if (!originalSelectionIds.includes(item.id)) {
                  expandView[item.id] = !expandView[item.id];
                }
              }
            "
          >
            <img v-if="item.image" :src="item.image" class="h-12 w-12 rounded-lg object-cover" />
            <span v-else class="h-12 w-12 rounded-lg bg-brand-200 flex items-center justify-center">
              <Icon icon="uim:box" class="text-brand-500 h-8 w-8" />
            </span>
            <div class="text-sm flex-1 truncate">
              <h4 class="text-sm truncate mb-1">{{ item.product_name }}</h4>
              <span v-if="!item.has_variant" class="truncate text-sm font-medium">
                {{ formatNaira(item.price_sold) }}
              </span>
              <span v-else>
                {{
                  item.selected_skus.length +
                  " " +
                  pluralize("variant", item.selected_skus.length) +
                  " selected"
                }}
              </span>
            </div>
            <div>
              <Dropdown v-if="!originalSelectionIds.includes(item.id)" :items="menuItems">
                <template #label>
                  <span class="flex" @click="activeItem = item">
                    <Icon icon="tabler:dots" class="h-4 w-4" />
                  </span>
                </template>
              </Dropdown>
              <span
                v-else
                class="text-xs px-1.5 py-0.5 text-white rounded-sm w-auto flex justify-center items-center bg-brand-300"
              >
                <small> Pre-Selected </small>
              </span>
            </div>
          </div>

          <hr
            class="border-brand-200 my-2"
            :class="{ hidden: !(item.has_variant && expandView[item.id]) }"
          />

          <!-- Has variant -->
          <div
            v-if="
              item.has_variant && expandView[item.id] && !originalSelectionIds.includes(item.id)
            "
            class="space-y-3"
          >
            <div class="flex gap-1 justify-between">
              <h4 class="text-sm">
                Selected Variants ({{
                  item.sku.filter((x) => item.selected_skus.includes(x.sku)).length
                }})
              </h4>

              <AppButton
                variant="text"
                :label="
                  item.sku.filter((x) => item.selected_skus.includes(x.sku)).length ===
                  item.sku.length
                    ? 'Unmark all'
                    : 'Mark all'
                "
                @click="toggleMarkAll(item)"
              />
            </div>

            <div v-for="(sku, m) in item.sku" :key="m" class="grid grid-cols-10 gap-1.5 w-full">
              <div class="flex items-center gap-2 col-span-4">
                <Checkbox
                  :model-value="item.selected_skus.includes(sku.sku)"
                  :disabled="!sku.qty"
                  @update:model-value="() => toggleSelection(item, sku.sku)"
                />
                <span
                  class="capitalize text-sm"
                  :class="{ 'line-through': !item.selected_skus.includes(sku.sku) }"
                >
                  {{ getComboName(sku) }}
                </span>
              </div>

              <div class="col-span-3">
                <TextInput
                  :model-value="sku.event_qty"
                  type="number"
                  dense
                  placeholder="0"
                  required
                  :min="1"
                  :max="sku.qty"
                  :suffix="'/ ' + sku.qty"
                  :disabled="!item.selected_skus.includes(sku.sku)"
                  @update:model-value="(value) => updateVariantQuantity(item.id, sku.id, value)"
                />
              </div>

              <div class="col-span-3">
                <TextInput
                  v-model.number="sku.event_price"
                  type="number"
                  dense
                  placeholder="0"
                  required
                  class="w-full"
                  :disabled="!item.selected_skus.includes(sku.sku)"
                  @update:model-value="(value) => updateVariantPrice(item.id, sku.id, value)"
                />
              </div>
            </div>
          </div>

          <!-- No variant -->
          <div
            v-if="!item.has_variant && !originalSelectionIds.includes(item.id)"
            class="flex items-center justify-end gap-1"
          >
            <AppButton
              icon="mdi:minus"
              smaller
              variant="tonal"
              :disabled="item.quantity < 2 || originalSelectionIds.includes(item.id)"
              @click="updateQuantity(item.id, -1)"
            />
            <TextInput
              :model-value="
                originalSelectionIds.includes(item.id) ? item.quantity : item.quantity || 1
              "
              type="number"
              dense
              placeholder="0"
              required
              class="!w-20"
              :min="1"
              :disabled="originalSelectionIds.includes(item.id)"
              :max="getProdSkuQty(item)"
              :suffix="'/ ' + getProdSkuQty(item)"
              @update:model-value="
                (value) => {
                  console.log('Updating quantity:', value);
                  updateQuantity(item.id, value, true);
                }
              "
            />
            <AppButton
              icon="mdi:plus"
              smaller
              variant="tonal"
              :disabled="
                item.quantity === getProdSkuQty(item) || originalSelectionIds.includes(item.id)
              "
              @click="updateQuantity(item.id, 1)"
            />
          </div>
        </div>
      </div>

      <div class="py-12" />

      <div class="bg-brand-100 border-t border-brand-200 fixed bottom-0 w-full p-2 -left-0 mt-4">
        <div class="flex justify-between text-sm py-2">
          <span class="text-brand-300">Total Items Quantity ({{ totalItemsQuantity }})</span>
          <span class="font-medium">{{ formatNaira(totalProductAmount, true) }}</span>
        </div>
        <hr class="mb-2" />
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
            :loading="loading"
            :label="isUpdate ? 'Add Products' : 'Next: Summary'"
            :icon="!isUpdate && 'bi:arrow-right'"
            class="w-2/3 flex-row-reverse"
          />
        </div>
      </div>
    </form>

    <Modal :open="showPrice" title="Change Price" size="md" @update:open="showPrice = false">
      <form class="flex flex-col gap-4" @submit.prevent="onChangePrice">
        <TextInput
          v-model="activeItem.price_sold"
          label="Price Sold"
          placeholder="e.g. 20500"
          required
          @input="
            (e) => {
              const val = e.target.value.replace(/[^0-9]/g, '');
              activeItem.price_sold = Number(val).toLocaleString();
            }
          "
          @keypress="keyPressNumberOnly"
        />

        <AppButton type="submit" label="Change Price" class="w-full" />
      </form>
    </Modal>

    <ConfirmRemoveModal
      v-model="showDelete"
      :active-item="activeItem"
      @remove="removeItem(activeItem.id)"
    />
  </div>
</template>
