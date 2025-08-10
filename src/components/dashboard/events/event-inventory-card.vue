<script setup>
import { Icon } from "@iconify/vue";
import { ref, computed, watch } from "vue";
import { useRoute } from "vue-router";
import { toast } from "vue3-toastify";
import AppButton from "~/components/common/app-button.vue";
import Checkbox from "~/components/common/checkbox.vue";
import Modal from "~/components/common/modal.vue";
import Switch from "~/components/common/switch.vue";
import TextInput from "~/components/common/text-input.vue";
import { useAddPopupEventProducts } from "~/composables/api/events";
import { formatNaira } from "~/utilities/formatNaira";
import { pluralize } from "~/utilities/pluralize";

const props = defineProps({ item: Object, isPast: Boolean });
const emit = defineEmits(["refresh"]);

const route = useRoute();
const expanded = ref({});
const openConfirmModal = ref(false);
const updateQtyModal = ref(false);
const pendingAvailability = ref(false);

const itemSkus = ref([]);
const draftItemSkus = ref([]);

watch(
  () => props.item,
  (newItem) => {
    itemSkus.value = newItem?.sku
      ?.filter((sku) => sku.event_data?.[route.params.id])
      ?.map((sku) => ({
        ...sku,
        draft_qty: sku.event_data[route.params.id].qty,
        draft_price: sku.event_data[route.params.id].price,
        event_data: {
          [route.params.id]: {
            ...sku.event_data[route.params.id],
          },
        },
      }));
  },
  { immediate: true },
);

const lowestSkuPrice = computed(() => {
  return itemSkus.value.length
    ? formatNaira(Math.min(...itemSkus.value.map((s) => s.event_data[route.params.id].price)))
    : "";
});

const highestSkuPrice = computed(() => {
  return itemSkus.value.length
    ? formatNaira(Math.max(...itemSkus.value.map((s) => s.event_data[route.params.id].price)))
    : "N/A";
});

// Set actual toggle state (not readonly)
const enabled = ref(props?.item?.display_event_data?.[route.params.id]?.display_product || false);

const toggleItems = () => {
  expanded.value[props.item?.id] = !expanded.value[props.item?.id];
};

const initializeDraftState = () => {
  draftItemSkus.value = itemSkus.value.map((sku) => ({
    ...sku,
    draft_qty: sku.event_data[route.params.id].qty,
    draft_price: sku.event_data[route.params.id].price,
    event_data: {
      [route.params.id]: {
        ...sku.event_data[route.params.id],
      },
    },
  }));
};

const openManageModal = () => {
  initializeDraftState();
  updateQtyModal.value = true;
};

const cancelManageModal = () => {
  updateQtyModal.value = false;
  draftItemSkus.value = [];
};

const { mutate: addEventProducts, isPending } = useAddPopupEventProducts();

const handleSwitchChange = (val) => {
  pendingAvailability.value = val;
  openConfirmModal.value = true;
};

const onConfirmChange = (type = "availability") => {
  const payload = {
    product: props.item.id,
    ...(type === "availability"
      ? {
          display_product: pendingAvailability.value,
          event_data: itemSkus.value.map((sku) => ({
            sku_id: sku.id,
            qty: sku.event_data[route.params.id].qty,
            price: sku.event_data[route.params.id].price,
          })),
        }
      : {
          event_data: draftItemSkus.value.map((sku) => ({
            sku_id: sku.id,
            qty: sku.draft_qty,
            price: sku.draft_price,
          })),
        }),
  };

  addEventProducts(
    { eventId: Number(route.params.id), payload: [payload] },
    {
      onSuccess: () => {
        toast.success("Product details updated successfully");
        enabled.value = pendingAvailability.value;
        openConfirmModal.value = false;
        updateQtyModal.value = false;

        if (type === "price_qty") {
          // Update the main itemSkus with the draft values
          itemSkus.value = draftItemSkus.value.map((draftSku) => ({
            ...draftSku,
            event_data: {
              [route.params.id]: {
                ...draftSku.event_data[route.params.id],
                qty: draftSku.draft_qty,
                price: draftSku.draft_price,
              },
            },
          }));
          // Clear draft state
          draftItemSkus.value = [];
        }
        emit("refresh");
      },
    },
  );
};

const getComboName = (sku) => {
  const opt1 = sku.option1?.replace(/.*:/, "").trim();
  const opt2 = sku.option2?.replace(/.*:/, "").trim();
  return [opt1, opt2].filter(Boolean).join(" / ");
};

const itemCopy = computed(() => JSON.parse(JSON.stringify(props.item)));
</script>

<template>
  <div class="bg-brand-50 border border-brand-200 p-2 rounded-xl" @click="toggleItems">
    <div class="flex items-start gap-2.5">
      <img
        v-if="item?.images?.length"
        :src="item.images[0]?.image"
        class="h-12 w-12 rounded-lg object-cover"
        alt="Product Image"
      />
      <span v-else class="h-12 w-12 rounded-lg bg-brand-200 flex items-center justify-center">
        <Icon icon="uim:box" class="text-brand-500 h-8 w-8" />
      </span>

      <div class="text-sm flex-1 truncate">
        <h4 class="text-sm truncate mb-1 capitalize">{{ item.product_name }}</h4>
        <span v-if="item.sku.length > 1" class="truncate text-sm font-medium">
          {{
            lowestSkuPrice === highestSkuPrice
              ? highestSkuPrice
              : `${lowestSkuPrice} - ${highestSkuPrice}`
          }}
        </span>
        <span v-else>
          {{ formatNaira(item.sku[0].event_data[route.params.id]?.price || item.price || 0) }}
        </span>
      </div>

      <div class="flex flex-col items-end gap-1">
        <Icon
          v-if="!isPast"
          icon="ph:pencil-line-duotone"
          class="h-5 w-5 text-brand-500"
          @click="openManageModal"
        />
        <span v-if="item.sku.length > 1" class="text-sm">
          {{ itemSkus.length }} {{ pluralize("variant", itemSkus.length) }}
        </span>
      </div>
    </div>

    <hr
      class="border-brand-200 my-2"
      :class="{ hidden: !(item.sku?.length > 1 && expanded[item?.id]) }"
    />

    <div v-if="item.sku.length > 1 && expanded[item?.id]" class="space-y-2 px-2">
      <div v-for="(sku, index) in itemSkus" :key="index" class="flex justify-between gap-1 text-sm">
        <div class="flex items-center gap-1">
          <span class="capitalize">{{ getComboName(sku) }}</span>
          <Icon icon="mdi:dot" />
          <span>
            Qty: {{ sku.event_data[route.params.id]?.qty }}
            <span class="text-brand-300">/ {{ sku.qty }}</span>
          </span>
        </div>
        <span>{{ formatNaira(sku.event_data[route.params.id]?.price) }}</span>
      </div>
    </div>

    <div class="border-t pt-2 mt-2 flex justify-end" @click="(e) => e.stopPropagation()">
      <Switch
        :model-value="enabled"
        dense
        :disabled="isPast"
        :label="enabled ? 'Available' : 'Unavailable'"
        @update:model-value="handleSwitchChange"
      />
    </div>

    <!-- Availability Confirmation Modal -->
    <Modal
      :open="openConfirmModal"
      title="Change Product Availability"
      size="md"
      @update:open="openConfirmModal = $event"
    >
      <p>
        Are you sure you want to mark this product as
        <strong>{{ pendingAvailability ? "available" : "unavailable" }}</strong
        >?
      </p>
      <div class="grid grid-cols-2 gap-2 mt-4">
        <AppButton
          label="Cancel"
          variant="outlined"
          class="text-brand-500"
          @click="openConfirmModal = false"
        />
        <AppButton
          label="Confirm"
          :loading="isPending"
          class="bg-brand-500 text-white"
          @click="onConfirmChange('availability')"
        />
      </div>
    </Modal>

    <!-- Manage Product Modal - SKU, Quantity & Price -->
    <Modal
      :open="updateQtyModal"
      :title="`Manage Product`"
      size="md"
      @update:open="(val) => !val && cancelManageModal()"
    >
      <div class="bg-brand-50 border border-brand-200 p-2 rounded-xl">
        <div class="flex items-start gap-2.5">
          <img
            v-if="itemCopy?.images?.length"
            :src="itemCopy.images[0]?.image"
            class="h-12 w-12 rounded-lg object-cover"
            alt="Product Image"
          />
          <span v-else class="h-12 w-12 rounded-lg bg-brand-200 flex items-center justify-center">
            <Icon icon="uim:box" class="text-brand-500 h-8 w-8" />
          </span>

          <div class="text-sm flex-1 truncate">
            <h4 class="text-sm truncate mb-1 capitalize">{{ itemCopy.product_name }}</h4>
            <span v-if="itemCopy.sku.length > 1" class="truncate text-sm font-medium">
              {{
                lowestSkuPrice === highestSkuPrice
                  ? highestSkuPrice
                  : `${lowestSkuPrice} - ${highestSkuPrice}`
              }}
            </span>
            <span v-else>
              {{
                formatNaira(
                  itemCopy.sku[0].event_data[route.params.id]?.price || itemCopy.price || 0,
                )
              }}
            </span>
          </div>
        </div>

        <hr class="border-brand-200 my-2" />

        <div
          v-for="(sku, m) in itemCopy.sku"
          :key="m"
          class="grid gap-1.5 mb-3"
          :class="itemCopy.sku.length > 1 ? 'grid-cols-10 gap-2' : 'grid-cols-6 gap-3'"
        >
          <div v-if="itemCopy.sku.length > 1" class="col-span-4 flex items-center gap-2">
            <Checkbox
              v-if="itemCopy.sku.length > 1"
              :model-value="draftItemSkus.some((x) => x.sku === sku.sku)"
              :disabled="!sku.qty"
              @update:model-value="
                () => {
                  const foundSku = draftItemSkus.find((x) => x.sku === sku.sku);
                  if (foundSku) {
                    draftItemSkus = draftItemSkus.filter((x) => x.sku !== sku.sku);
                  } else {
                    const skuPrice = sku.event_data?.[route.params.id]?.price || sku.price;
                    const skuQty = sku.event_data?.[route.params.id]?.qty || sku.qty;
                    draftItemSkus.push({
                      ...sku,
                      draft_qty: skuQty,
                      draft_price: skuPrice,
                      event_data: {
                        [route.params.id]: {
                          ...sku.event_data?.[route.params.id],
                          price: skuPrice,
                          qty: skuQty,
                          available: skuQty > 0,
                        },
                      },
                    });
                  }
                }
              "
            />
            <span class="text-sm capitalize">
              {{ getComboName(sku) || itemCopy?.product_name }}
            </span>
          </div>
          <TextInput
            class="col-span-3"
            type="number"
            dense
            :label="itemCopy.sku.length > 1 && m ? '' : 'Qty'"
            :model-value="draftItemSkus.find((x) => x.sku === sku.sku)?.draft_qty || 0"
            :suffix="'/ ' + sku.qty"
            :max="sku.qty"
            :disabled="!draftItemSkus.some((x) => x.sku === sku.sku)"
            @update:model-value="
              (val) => {
                const foundSku = draftItemSkus.find((x) => x.sku === sku.sku);
                if (foundSku) foundSku.draft_qty = Number(val);
              }
            "
          />

          <TextInput
            class="col-span-3"
            type="number"
            dense
            :label="itemCopy.sku.length > 1 && m ? '' : 'Price'"
            :disabled="!draftItemSkus.some((x) => x.sku === sku.sku)"
            :model-value="draftItemSkus.find((x) => x.sku === sku.sku)?.draft_price || 0"
            @update:model-value="
              (val) => {
                const foundSku = draftItemSkus.find((x) => x.sku === sku.sku);
                if (foundSku) foundSku.draft_price = Number(val);
              }
            "
          />
        </div>
        <div class="grid grid-cols-2 gap-2 mt-4">
          <AppButton
            label="Cancel"
            variant="outlined"
            class="text-brand-500"
            @click="cancelManageModal"
          />
          <AppButton
            label="Save"
            class="bg-brand-500 text-white"
            :loading="isPending"
            @click="onConfirmChange('price_qty')"
          />
        </div>
      </div>
    </Modal>
  </div>
</template>
