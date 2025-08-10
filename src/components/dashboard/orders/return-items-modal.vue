<script setup>
import { computed, ref, watch } from "vue";
import { toast } from "vue3-toastify";
import AlertBox from "~/components/common/alert-box.vue";
import AppButton from "~/components/common/app-button.vue";
import Checkbox from "~/components/common/checkbox.vue";
import Chip from "~/components/common/chip.vue";
import LoadingIcon from "~/components/common/loading-icon.vue";
import Modal from "~/components/common/modal.vue";
import Tabs from "~/components/common/tabs.vue";
import { useGetOrderItems, useReturnOrderItems } from "~/composables/api/sales/orders";
import { formatNaira } from "~/utilities/formatNaira";
import { pluralize } from "~/utilities/pluralize";

const props = defineProps({ modelValue: Boolean, order: Object });
const emit = defineEmits(["update:modelValue", "refresh"]);

const tab = ref("return");
const selected = ref([]);

const orderRef = computed(() => props.order?.order_ref);

const {
  data: orderItems,
  isPending: isFetchingItems,
  refetch: refetchItems,
} = useGetOrderItems(orderRef, !!props.order);

watch(orderRef, () => {
  if (orderRef.value) refetchItems();
});

watch(
  () => props.modelValue,
  () => {
    tab.value = "return";
  },
);

const returnedItems = computed(() => orderItems.value?.filter((x) => x.is_returned) || []);
const availableItems = computed(() => orderItems.value?.filter((x) => !x.is_returned) || []);

const { mutate: returnOrderItems, isPending: loading } = useReturnOrderItems();
const onReturnItems = () => {
  returnOrderItems(
    { orderId: props.order?.id, items: selected.value.map((item) => item.id) },
    {
      onSuccess: () => {
        toast.success(`${selected.value.length} item(s) returned!`);
        selected.value = [];
        refetchItems();
        emit("refresh");
      },
    },
  );
};

const toggleSelection = (item, checked) => {
  if (checked) {
    selected.value.push(item);
  } else {
    selected.value = selected.value.filter((i) => i !== item);
  }
};

const toggleMarkAll = () => {
  if (selected.value.length === availableItems.value.length) {
    selected.value = [];
  } else {
    selected.value = [...availableItems.value];
  }
};
</script>

<template>
  <Modal
    :open="modelValue"
    title="Returned Items"
    size="md"
    @update:open="emit('update:modelValue', $event)"
  >
    <LoadingIcon v-if="isFetchingItems" icon-class="!h-10 !w-10" class="!py-3" />
    <Tabs
      v-else
      v-model="tab"
      :tabs="[
        { label: 'Return', value: 'return' },
        { label: 'Returned Items', value: 'returned' },
      ]"
      equal
    >
      <template #return>
        <AlertBox
          variant="warning"
          label="Note"
          text="Select the items that have been returned back to store"
          class="mb-6"
        />

        <section>
          <div class="flex justify-between mb-2 items-center">
            <h4 class="font-medium">
              Select {{ pluralize("item", availableItems.length) }} ({{ availableItems.length }})
            </h4>
            <AppButton
              variant="text"
              :label="selected.length === availableItems.length ? 'Unmark all' : 'Mark all'"
              @click="toggleMarkAll"
            />
          </div>
          <template v-if="availableItems.length">
            <div class="space-y-3 mb-4">
              <div
                v-for="(item, index) in availableItems"
                :key="index"
                class="flex gap-2 items-center"
              >
                <Checkbox
                  :model-value="selected.includes(item)"
                  @update:model-value="(checked) => toggleSelection(item, checked)"
                />
                <img
                  class="h-12 w-12 rounded bg-brand-200"
                  :src="item.images.length ? item.images?.[0].image : ''"
                />
                <div class="flex-1 text-sm">
                  <h4>
                    {{ item.product_info?.product_name || "Uknown" }}
                  </h4>
                  <p class="font-medium">{{ formatNaira(item.price_sold) }}</p>
                </div>
                <Chip :label="`${item.qty + ' ' + pluralize('unit', item.qty)}`" dense />
              </div>
            </div>

            <AppButton
              :label="`Return Selected (${selected.length})`"
              :disabled="!selected.length"
              class="w-full"
              :loading="loading"
              @click="onReturnItems"
            />
          </template>
          <template v-else>
            <p class="py-4 text-center">No item available for return selection.</p>
          </template>
        </section>
      </template>

      <template #returned>
        <div class="flex justify-between mb-4 items-center">
          <h4 class="font-medium">
            {{ pluralize("Item", returnedItems.length) }} returned ({{ returnedItems.length }})
          </h4>
        </div>
        <div v-if="returnedItems.length" class="space-y-3 mb-4">
          <div v-for="(item, index) in returnedItems" :key="index" class="flex gap-2 items-center">
            <img
              class="h-12 w-12 rounded bg-brand-200"
              :src="item.images.length ? item.images?.[0].image : ''"
            />
            <div class="flex-1 text-sm">
              <h4>
                {{ item.product_info?.product_name || "Unknown" }}
              </h4>
              <p class="font-medium">{{ formatNaira(item.price_sold) }}</p>
            </div>
            <Chip :label="`${item.qty + ' ' + pluralize('unit', item.qty)}`" dense />
          </div>
        </div>
        <template v-else>
          <p class="py-4 text-center">
            No returned {{ pluralize("item", returnedItems.length) }} yet.
          </p>
        </template>
      </template>
    </Tabs>
  </Modal>
</template>
