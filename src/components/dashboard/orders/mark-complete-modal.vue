<script setup>
import { Icon } from "@iconify/vue";
import { computed, ref, watch } from "vue";
import { toast } from "vue3-toastify";
import AlertBox from "~/components/common/alert-box.vue";
import AppButton from "~/components/common/app-button.vue";
import Modal from "~/components/common/modal.vue";
import TextInput from "~/components/common/text-input.vue";
import { useMarkAsComplete, useUpdatePartialFulfillment } from "~/composables/api/sales/orders";
import { pluralize } from "~/utilities/pluralize";

const props = defineProps({ modelValue: Boolean, order: { type: Object } });
const emit = defineEmits(["update:modelValue", "refresh"]);
const openMarkAll = ref(false);
const { mutate: markAsComplete, isPending: loading } = useMarkAsComplete();
const { mutate: updatePartialFulfillment, isPending: updating } = useUpdatePartialFulfillment();

// Track quantities for each item
const itemQuantities = ref({});

// Initialize quantities when order changes
const initializeQuantities = () => {
  if (props.order?.items?.length) {
    props.order.items.forEach((item) => {
      itemQuantities.value[item.id] = item.delivered_qty || 0;
    });
  }
};

watch(
  () => props.modelValue,
  (newVal) => {
    if (newVal) {
      initializeQuantities();
    } else {
      itemQuantities.value = {}; // Reset quantities when modal is closed
    }
  },
  { immediate: true },
);

const updateQuantity = (itemId, change) => {
  const currentQty = itemQuantities.value[itemId] || 0;
  const newQty = currentQty + change;
  const item = props.order?.items.find((i) => i.id === itemId);
  const maxQty = item?.qty || 0;

  if (newQty >= 0 && newQty <= maxQty) {
    itemQuantities.value[itemId] = newQty;
  }
};

const getOutstandingQuantity = (item) => {
  const delivered = itemQuantities.value[item.id] || 0;
  const previouslyDelivered = item.delivered_qty || 0;
  return item.qty - previouslyDelivered - (delivered - previouslyDelivered);
};

const onMarkComplete = () => {
  markAsComplete(props.order?.id, {
    onSuccess: () => {
      toast.success("Order has been marked as fulfilled");
      emit("update:modelValue", false);
      emit("refresh");
    },
  });
};

const fulfillmentData = computed(() => {
  return Object.entries(itemQuantities.value)
    .filter(([itemId, qty]) => {
      const item = props.order?.items.find((i) => i.id == itemId);
      // Exclude items already fully delivered
      return item && item.delivered_qty < item.qty && qty > 0;
    })
    .map(([itemId, qty]) => ({ id: Number(itemId), delivered_qty: qty }));
});

const onUpdatePartial = () => {
  const allFulfilled = props.order?.items.every(
    (item) => itemQuantities.value[item.id] >= item.qty,
  );

  // Transform the data to send only the difference to the backend
  const payloadItems = fulfillmentData.value
    .map((item) => {
      const orderItem = props.order?.items.find((i) => i.id === item.id);
      const previouslyDelivered = orderItem?.delivered_qty || 0;
      const currentQuantity = itemQuantities.value[item.id];
      const difference = currentQuantity - previouslyDelivered;

      return {
        id: item.id,
        delivered_qty: difference,
      };
    })
    .filter((item) => item.delivered_qty > 0); // Only send items with positive difference

  updatePartialFulfillment(
    { id: props.order?.id, items: payloadItems },
    {
      onSuccess: () => {
        toast.success(`Order has been ${allFulfilled ? "completely" : "partially"} fulfilled`);
        emit("update:modelValue", false);
        emit("refresh");
      },
    },
  );
};
</script>

<template>
  <Modal
    :open="modelValue"
    :title="`Fulfill Order (${(order?.customer_info.first_name + ' ' + order?.customer_info.last_name).trim()})`"
    size="md"
    @update:open="emit('update:modelValue', $event)"
  >
    <AlertBox
      variant="warning"
      label="Note"
      text="Specify the delivered quantities for this order: max qty, qty remaining, order qty"
      class="mb-6"
    />

    <form @submit.prevent="onUpdatePartial">
      <div class="flex justify-between mb-2 items-center">
        <h4 class="font-medium mb-2">
          All {{ pluralize("item", order?.items.length || 0) }} ({{ order?.items.length }})
        </h4>
        <AppButton variant="text" label="Mark All as Fulfilled" @click="openMarkAll = true" />
      </div>
      <div class="space-y-3 mb-6">
        <div
          v-for="(item, v) in order?.items"
          :key="v"
          class="flex gap-2 justify-between items-center"
        >
          <div class="flex gap-2 items-center">
            <img
              v-if="item.images?.length"
              :src="item.images[0].image"
              class="h-12 w-12 rounded-md bg-brand-100"
            />
            <span v-else class="h-12 w-12 rounded-md bg-brand-200 flex items-center justify-center">
              <Icon icon="icon-park-solid:shopping-bag" class="text-brand-500 h-7 w-7" />
            </span>
            <!-- details -->
            <div class="flex-1">
              <h4>
                {{ item.product_info?.product_name || "Unknown" }}
              </h4>
              <p class="text-brand-300 text-xs flex items-center">
                <span class="text-brand-400">Qty: {{ item.qty }}</span>
                <span
                  v-if="[item.selected_option1, item.selected_option2].filter(Boolean).length"
                  class="text-brand-500 px-1"
                  >&bull;</span
                >
                <span>
                  {{ [item.selected_option1, item.selected_option2].filter(Boolean).join("/") }}
                </span>
                <span v-if="item.delivered_qty == item.qty" class="text-brand-500 px-1">
                  &bull;
                </span>
                <span v-if="item.delivered_qty == item.qty" class="text-brand-500 font-medium">
                  Fulfilled
                </span>
              </p>
            </div>
          </div>

          <!-- actions -->
          <div>
            <span
              v-if="item.delivered_qty < item.qty"
              class="flex items-center justify-end gap-1 text-orange-600 text-xs"
            >
              <Icon icon="solar:info-circle-bold-duotone" class="h-3 w-3" />
              {{ getOutstandingQuantity(item) }} Outstanding
            </span>

            <div class="inline-flex gap-1 items-center">
              <AppButton
                icon="mdi:minus"
                smaller
                variant="tonal"
                :disabled="itemQuantities[item.id] <= item.delivered_qty"
                @click="updateQuantity(item.id, -1)"
              />
              <TextInput
                v-model.number="itemQuantities[item.id]"
                type="number"
                dense
                class="w-14 !h-9 !py-0"
                :suffix="`/ ${item.qty}`"
                :min="item.delivered_qty"
                :max="item.qty"
                :disabled="item.delivered_qty == item.qty"
              />
              <AppButton
                icon="mdi:plus"
                smaller
                variant="tonal"
                :disabled="item.delivered_qty == item.qty || itemQuantities[item.id] >= item.qty"
                @click="updateQuantity(item.id, 1)"
              />
            </div>
          </div>
        </div>
      </div>

      <div class="flex gap-6">
        <AppButton
          label="Fulfill"
          type="submit"
          :loading="updating"
          :disabled="!fulfillmentData.length"
          class="w-full"
        />
      </div>
    </form>

    <!-- Mark all as complete modal -->
    <Modal
      :open="openMarkAll"
      title="Mark All as Fulfilled"
      size="md"
      centered
      @update:open="openMarkAll = $event"
    >
      <p>You are about to mark all order items as fulfilled. This action cannot be undone.</p>
      <p class="text-brand-500 mb-5 mt-3">Are you sure you want to continue?</p>
      <div class="flex gap-4">
        <AppButton
          type="button"
          label="Cancel"
          variant="outlined"
          class="w-full"
          @click="openMarkAll = false"
        />
        <AppButton
          label="Yes, Mark All"
          :loading="loading"
          class="w-full"
          @click="onMarkComplete"
        />
      </div>
    </Modal>
  </Modal>
</template>
