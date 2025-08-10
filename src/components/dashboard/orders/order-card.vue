<script setup>
import { computed, ref } from "vue";
import Chip from "~/components/common/chip.vue";
import Dropdown from "~/components/common/dropdown.vue";
import Modal from "~/components/common/modal.vue";
import { useSalesStore } from "~/stores/sales";
import { getSmartDateLabel } from "~/utilities/formatDate";
import { formatNaira } from "~/utilities/formatNaira";
import {
  ORDER_CHANNELS,
  ORDER_PAYMENT_METHODS,
  ORDER_PAYMENT_STATUS,
  ORDER_SHIPPING_COMPANIES,
} from "~/constants/orders";
import { pluralize } from "~/utilities/pluralize";
import AppIcon from "~/components/common/app-icon.vue";
import { Icon } from "@iconify/vue";

const props = defineProps({
  order: { type: Object, default: () => ({}) },
  showActions: { type: Boolean, default: true },
  showItems: { type: Boolean, default: true },
  isPopup: { type: Boolean, default: false },
  loading: { type: Boolean, default: false },
});

const emit = defineEmits([
  "click",
  "view",
  "void",
  "delete",
  "edit",
  "open:dropdown",
  "edit:date",
  "complete",
  "issue",
  "share",
  "edit:payment",
  "return",
  "open:paid",
  "toggle:fulfilled",
]);

const isFulfilled = computed(() => {
  return props.order?.status && props?.order.items.every((item) => item.delivered_qty >= item.qty);
});

const menuItems = computed(() => {
  return [
    { label: "Edit date", action: () => emit("edit:date") },
    isFulfilled.value ? false : { label: "Fulfil Order", action: () => emit("complete") },
    { label: "Complaints", action: () => emit("issue") },
    {
      label:
        props.order?.payment_status === 1
          ? "Share receipt"
          : props.order?.payment_status === 2
            ? "Share invoice/receipt"
            : "Share invoice",
      action: () => emit("share"),
    },
    props.order?.payment_status === 1
      ? false
      : { label: "Update payment", action: () => emit("edit:payment") },
    // { label: "Return item", action: () => emit("return") },
    {
      label: "Void order",
      class: "text-error",
      action: () => emit("void"),
    },
    !props.order?.payment_status
      ? {
          label: "Delete order",
          class: "text-error",
          action: () => emit("delete"),
        }
      : false,
  ].filter(Boolean);
});

const salesStore = useSalesStore();

const customerName = computed(() => {
  const { first_name = "", last_name = "" } = props.order.customer_info || {};
  return (first_name + " " + last_name).trim() || "Unknown Customer";
});

const returnedItemsCount = computed(() => {
  return props.order.items?.filter((item) => item.is_returned).length || 0;
});
const itemsNoteCount = computed(() => {
  return props.order.items?.filter((item) => item.note).length || 0;
});

// latest and not more than 1 min
const isLatest = computed(() => {
  return (
    salesStore.latestOrder.id == props.order.order_ref &&
    salesStore.latestOrder.timestamp > Date.now() - 60 * 1000
  );
});

const showOrderItems = ref({});

const toggleOrderItems = () => {
  if (!props.order?.is_voided) {
    showOrderItems.value[props.order?.order_ref] = !showOrderItems.value[props.order?.order_ref];
  }
};

const showNoteModal = ref(false);
const activeNote = ref({ itemName: "", note: "" });
const openNote = (item) => {
  activeNote.value = { itemName: item.product_info?.product_name || "Unknown", note: item.note };
  showNoteModal.value = true;
};

const getItemSkuPrice = (item) => {
  return (
    item.product_info?.sku?.find((sku) => {
      return sku.option1 === item.selected_option1 && sku.option2 === item.selected_option2;
    })?.price || item.price_sold
  );
};
</script>

<template>
  <div
    class="bg-brand-50 border border-brand-200 p-3 rounded-xl cursor-pointer"
    :class="{ relative: isLatest, 'opacity-75': order.is_voided }"
    @click="toggleOrderItems"
  >
    <div>
      <div class="flex items-start gap-2.5">
        <div class="text-sm flex-1 truncate">
          <div class="flex items-center mb-1 gap-1">
            <h4 class="font-medium text-sm truncate text-left capitalize">
              {{ customerName }}
            </h4>
            <span
              v-if="order?.is_voided"
              v-tooltip.right="
                order?.void_reason
                  ? `VOIDED: ${order?.void_reason}`
                  : 'This order has been voided and will not be processed.'
              "
            >
              <AppIcon name="InfoCircle" class="text-error" :size="20" />
            </span>
            <span class="font-semibold text-sm flex-1 text-right ml-4">
              {{ formatNaira(order.total_amount) }}
            </span>
          </div>
          <div class="flex items-center justify-between gap-2 mb-1">
            <p class="text-brand-300 text-sm flex flex-wrap items-center">
              <span :class="{ 'text-xl': isPopup }">
                #{{ order?.order_ref.slice(isPopup ? order?.order_ref?.length - 6 : 0) }}
              </span>
              <span v-if="!isPopup" class="text-brand-500 px-1">&bull;</span>
              <span v-if="!isPopup">
                {{ getSmartDateLabel(order.order_date) }}
              </span>
            </p>
            <p class="truncate text-sm">
              {{
                order.items?.reduce((acc, item) => acc + (item.delivered_qty || 0), 0) +
                "/" +
                order.items?.reduce((acc, item) => acc + item.qty, 0)
              }}
            </p>
          </div>
        </div>
      </div>
      <div v-if="!isPopup" class="text-sm flex flex-wrap items-center gap-2 mt-2">
        <!-- issues count -->
        <span
          class="inline-flex items-center"
          :class="order?.is_voided ? 'text-gray-600' : 'text-error'"
        >
          {{ order?.issues_count || 0 }}
          <AppIcon name="Flag" size="16" />
        </span>
        <!-- returned items count -->
        <span
          class="inline-flex items-center"
          :class="order?.is_voided ? 'text-gray-600' : 'text-yellow-800'"
        >
          {{ returnedItemsCount }} <AppIcon name="ConvertCard" size="16" />
        </span>
        <!-- notes count -->
        <span
          class="inline-flex items-center"
          :class="order?.is_voided ? 'text-gray-600' : 'text-purple-800'"
        >
          {{ itemsNoteCount }} <AppIcon name="ClipboardText" size="16" />
        </span>
      </div>
    </div>

    <!-- Items Section -->
    <div
      v-if="showItems && showOrderItems[order.order_ref]"
      class="border-t border-brand-200 space-y-3 mt-2 pt-2"
    >
      <div
        v-for="(item, x) in order?.items"
        :key="x"
        class="flex items-center gap-2.5 cursor-pointer"
        @click.stop="openNote(item)"
      >
        <!-- image -->
        <img v-if="item.images?.length" :src="item.images[0].image" class="h-8 w-8 rounded-md" />
        <span v-else class="h-8 w-8 rounded-md bg-brand-200 flex items-center justify-center">
          <AppIcon name="BagHappy" size="20" class="text-brand-500" />
        </span>
        <div class="flex-1 truncate">
          <div class="flex justify-between gap-1">
            <!-- name -->
            <h4 class="text-xs font-medium truncate text-left capitalize">
              {{ item.product_info?.product_name || "Unknown" }}
            </h4>
            <!-- price sold && original price -->
            <div class="flex items-end gap-0.5">
              <span
                v-if="getItemSkuPrice(item) !== item.price_sold"
                class="text-xs text-brand-300 line-through"
              >
                {{ formatNaira(getItemSkuPrice(item)) }}
              </span>
              <span class="font-medium text-xs">{{ formatNaira(item.price_sold) }}</span>
            </div>
          </div>
          <div class="flex justify-between gap-1">
            <!-- Qty, selected variant, note -->
            <p class="text-brand-300 text-xs flex items-center gap-0.5">
              <span class="text-brand-400">Qty: {{ item.qty }}</span>
              <span
                v-if="[item.selected_option1, item.selected_option2].filter(Boolean).length"
                class="text-brand-500 px-1"
              >
                &bull;
              </span>
              <span>
                {{ [item.selected_option1, item.selected_option2].filter(Boolean).join("/") }}
              </span>
              <span v-if="item.note" class="text-brand-500 px-1">&bull;</span>
              <AppIcon v-if="item.note" name="ClipboardText" size="16" class="text-purple-800" />
            </p>
            <!--  -->
            <button
              v-if="isPopup"
              type="button"
              class="flex items-center gap-0.5 text-sm"
              :class="isFulfilled ? 'text-brand-500' : 'text-brand-300'"
              @click="emit('toggle:fulfilled')"
            >
              Fulfilled
              <AppIcon
                name="TickSquare"
                size="20"
                :class="isFulfilled ? 'text-brand-500' : 'text-brand-300'"
              />
            </button>
            <div
              v-else
              class="text-xs"
              :class="
                item.delivered_qty == item.qty
                  ? 'text-brand-500'
                  : item.delivered_qty && item.delivered_qty < item.qty
                    ? 'text-brand-600'
                    : 'text-brand-300'
              "
            >
              {{
                item.delivered_qty == item.qty
                  ? "Fulfilled"
                  : item.delivered_qty && item.delivered_qty < item.qty
                    ? `Partly fulfilled ${item.delivered_qty}/${item.qty}`
                    : "Unfulfilled"
              }}
            </div>
          </div>
        </div>
      </div>
      <hr class="border-brand-200" />
      <div class="space-y-1.5">
        <p class="flex justify-between gap-1 items-center text-brand-300 text-sm">
          <span>
            Subtotal ({{ order?.items?.length }} {{ pluralize("item", order?.items?.length) }}):
          </span>
          <span>{{ formatNaira(order?.products_total, true) }}</span>
        </p>
        <p
          v-if="order.shipping_mode"
          class="flex justify-between gap-1 items-center text-brand-300 text-sm"
        >
          <span class="flex flex-col">
            <span>
              Delivery ({{
                ORDER_SHIPPING_COMPANIES.find((x) => x.value == order?.shipping_company)?.label ||
                order?.shipping_company
              }}):
            </span>
            <span v-if="order?.shipping_provider === 'shipbubble'" class="text-xs">
              Provided by
              <img
                src="https://res.cloudinary.com/do2uxmtsx/image/upload/v1752203568/shipbubble_vgrkbu.png"
                alt="Shipbubble"
                class="h-3.5 inline-block align-middle ml-1"
              />
            </span>
          </span>
          <span>{{ formatNaira(order?.shipping_price, true) }}</span>
        </p>
        <hr class="border-brand-200" />
        <p class="flex justify-between gap-1 items-center text-base">
          <span class="text-brand-400 font-medium"> Total Amount </span>
          <span class="text-brand-500 font-bold">{{ formatNaira(order?.total_amount, true) }}</span>
        </p>
      </div>
    </div>

    <hr class="border-brand-200 my-2" />

    <div>
      <div class="flex justify-between">
        <h4 class="text-sm text-brand-300">Order state</h4>
        <!--  -->
        <Dropdown
          v-if="showActions && !order.is_voided"
          :items="menuItems"
          @toggle="emit('open:dropdown')"
        />
      </div>
      <!-- footer chips -->
      <div class="flex justify-between gap-1">
        <div class="flex gap-x-1 gap-y-2 flex-wrap">
          <!-- payment status -->
          <Chip
            dense
            variant="none"
            :class="
              order.payment_status === 1
                ? 'bg-brand-500/20 text-brand-500'
                : order.payment_status === 2
                  ? 'bg-amber-600/20 text-amber-600'
                  : 'bg-error/20 text-error'
            "
            :disabled="order.is_voided"
          >
            <AppIcon
              :name="ORDER_PAYMENT_STATUS.find((x) => x.value === order.payment_status).icon"
              size="20"
            />
            {{ ORDER_PAYMENT_STATUS.find((x) => x.value === order.payment_status).label }}
          </Chip>
          <!-- payment mode -->
          <Chip
            v-if="order.payment_status"
            class="bg-blue-600/20 text-blue-600"
            dense
            variant="none"
            icon="lets-icons:money-duotone"
            :disabled="order.is_voided"
          >
            <AppIcon
              :name="ORDER_PAYMENT_METHODS.find((x) => x.value === order.payment_mode).icon"
              size="20"
            />
            {{ ORDER_PAYMENT_METHODS.find((x) => x.value === order.payment_mode).label }}
          </Chip>
          <!-- shipping mode -->
          <Chip
            v-if="!isPopup"
            variant="none"
            :icon="
              order.shipping_mode ? 'ph:person-simple-bike-duotone' : 'solar:map-point-bold-duotone'
            "
            class="bg-amber-600/20 text-amber-600"
            dense
            :label="order.shipping_mode ? 'Delivery' : 'Pick up'"
            :disabled="order.is_voided"
          >
            <AppIcon :name="order.shipping_mode ? 'TruckFast' : 'Location'" size="20" />
            {{ order.shipping_mode ? "Delivery" : "Pick up" }}
          </Chip>
          <!-- Fulfilment -->
          <Chip
            v-if="!isPopup"
            :label="isFulfilled ? 'Fulfilled' : order.void ? 'Voided' : 'Ongoing'"
            dense
            variant="none"
            :class="isFulfilled ? 'bg-sky-500/20 text-sky-500' : 'bg-amber-600/20 text-amber-600'"
            :disabled="order.is_voided"
          >
            <AppIcon :name="isFulfilled ? 'TruckTick' : 'TruckTime'" size="20" />
            {{ isFulfilled ? "Fulfilled" : "Ongoing" }}
          </Chip>
          <!-- order channels -->
          <template v-if="!isPopup">
            <Chip
              v-if="order?.order_ref?.startsWith('2')"
              dense
              variant="none"
              class="bg-purple-500/20 text-purple-500"
              :disabled="order.is_voided"
            >
              <AppIcon
                :name="ORDER_CHANNELS.find((x) => x.value === order.channel).icon"
                size="20"
              />
              {{ ORDER_CHANNELS.find((x) => x.value === order.channel).label }}
            </Chip>
            <Chip
              v-else
              dense
              variant="none"
              class="bg-purple-500/20 text-purple-500"
              :disabled="order.is_voided"
            >
              <AppIcon
                :name="order?.order_ref?.startsWith('1') ? 'Global' : 'MenuBoard'"
                size="20"
              />
              {{ order?.order_ref?.startsWith("1") ? "Storefront" : "PopUp" }}
            </Chip>
          </template>
        </div>

        <Chip
          v-if="isPopup && order.payment_status"
          dense
          class="flex items-center gap-1"
          :disabled="order.is_voided"
        >
          <span>Paid to: </span>
          <AppIcon name="ShopAdd" size="20" class="text-brand-600" />
        </Chip>

        <Chip
          v-if="isPopup && !order.payment_status"
          dense
          variant="none"
          class="flex items-center gap-1 !rounded-md border-2 border-brand-200 text-brand-500"
          :disabled="order.is_voided"
          @click="emit('edit:payment')"
        >
          <div class="flex items-center justify-center bg-brand-500/40 rounded-sm size-4">
            <Icon icon="material-symbols-light:check" class="text-brand-500 size-3" />
          </div>
          Mark as Paid
        </Chip>
      </div>
    </div>

    <span
      v-if="!isPopup && isLatest"
      class="absolute top-0.5 left-0 text-[10px] px-1 py-0.5 text-white bg-brand-500 rounded-lg animate-bounce"
    >
      New
    </span>

    <!--  -->
    <Modal
      :open="showNoteModal"
      :title="`Note (${customerName} - ${activeNote.itemName})`"
      size="md"
      centered
      @update:open="() => (showNoteModal = false)"
    >
      <template #title>
        <h2 class="text-lg py-1"><b>Note</b> ({{ customerName }} - {{ activeNote.itemName }})</h2>
      </template>
      <div v-if="activeNote.note" class="p-2">
        {{ activeNote.note }}
      </div>
      <div v-else class="p-2 text-center text-brand-300 text-sm">No note for this item</div>
    </Modal>
  </div>
</template>
