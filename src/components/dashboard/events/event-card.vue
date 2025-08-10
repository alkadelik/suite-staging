<script setup>
import { computed } from "vue";
import AppButton from "~/components/common/app-button.vue";
import AppIcon from "~/components/common/app-icon.vue";
import Chip from "~/components/common/chip.vue";
import Dropdown from "~/components/common/dropdown.vue";
import { useSalesStore } from "~/stores/sales";
import { checkIfDateIsPast } from "~/utilities/formatDate";
import { formatNaira } from "~/utilities/formatNaira";
import { pluralize } from "~/utilities/pluralize";

const props = defineProps({
  event: { type: Object, default: () => ({}) },
  showActions: { type: Boolean, default: true },
});

const emit = defineEmits(["click", "delete", "open:dropdown"]);

const menuItems = computed(() =>
  [
    { label: "View event", action: () => emit("click") },
    {
      label: "Delete event",
      class: "text-error",
      action: () => emit("delete"),
    },
  ].filter(Boolean),
);

const salesStore = useSalesStore();

// latest and not more than 1 min
const isLatest = computed(() => {
  return (
    salesStore.latestEvent &&
    salesStore.latestEvent.id === props.event.event_ref &&
    salesStore.latestEvent.timestamp > Date.now() - 60 * 1000
  );
});

const formattedDate = computed(() => {
  const start = new Date(props?.event?.start_date).toLocaleString("en-US", { dateStyle: "medium" });
  const end = new Date(props?.event?.end_date).toLocaleString("en-US", { dateStyle: "medium" });
  return start + " - " + end;
});
</script>

<template>
  <div
    class="bg-brand-50 border border-brand-200 p-3 rounded-xl cursor-pointer"
    :class="{ relative: isLatest }"
    @click="emit('click')"
  >
    <div class="flex items-center gap-2.5">
      <div class="text-sm flex-1 truncate">
        <h4 class="font-medium text-sm truncate text-left mb-1 capitalize">
          {{ event?.event_name }}
        </h4>
        <p class="text-brand-300 text-xs flex flex-wrap items-center">
          {{ formattedDate }}
        </p>
      </div>
      <div class="flex flex-col items-end">
        <span class="font-semibold text-sm">
          {{ formatNaira(event?.participant_fee) }}
        </span>
        <p v-if="event?.products_count" class="text-sm">
          {{ event?.sales_count || 0 }}
          <span class="text-brand-300">{{ pluralize("sale", event?.sales_count || 0) }}</span>
        </p>
        <p v-else class="text-sm">
          0
          <span class="text-brand-300">product</span>
        </p>
      </div>
    </div>

    <hr class="border-brand-200 my-2" />

    <div class="flex justify-between gap-1">
      <div class="flex gap-1 flex-wrap">
        <Chip
          v-if="event?.products_count"
          :label="
            event?.sales_count == event?.products_count
              ? 'Sold out 🔥'
              : `${parseInt((event?.sales_count / event?.products_count) * 100 || 0)}% of items sold`
          "
          dense
        />
        <AppButton
          v-if="!event?.products_count && !checkIfDateIsPast(event?.end_date)"
          variant="outlined"
          smaller
          class="!px-2 !rounded"
          @click.stop="$router.push(`/dashboard/sales/events/${event.id}/inventory/add-product`)"
        >
          <AppIcon name="AddSquare" :size="20" />
          Add product
        </AppButton>
      </div>

      <Dropdown v-if="showActions" :items="menuItems" @open="emit('open:dropdown')" />
    </div>

    <span
      v-if="isLatest"
      class="absolute top-0.5 left-0 text-[10px] px-1 py-0.5 text-white bg-brand-500 rounded-lg animate-bounce"
    >
      New
    </span>
  </div>
</template>
