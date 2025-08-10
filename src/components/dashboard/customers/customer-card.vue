<script setup>
import { Icon } from "@iconify/vue";
import { computed } from "vue";
import Chip from "~/components/common/chip.vue";
import Dropdown from "~/components/common/dropdown.vue";
import { useSalesStore } from "~/stores/sales";
import { toast } from "vue3-toastify";
import AppIcon from "~/components/common/app-icon.vue";
import { getSmartDateLabel } from "~/utilities/formatDate";

const props = defineProps({
  showActions: { type: Boolean, default: true },
  showOrderCount: { type: Boolean, default: true },
  showPhone: { type: Boolean, default: true },
  showEmail: { type: Boolean, default: true },
  showLastPurchase: { type: Boolean, default: true },
  customer: { type: Object, default: () => ({}) },
  class: [String, Object],
});
const emit = defineEmits(["view", "edit", "delete", "open:dropdown"]);

const menuItems = computed(() => [
  { label: "View customer", icon: "mdi:eye", action: () => emit("view") },
  { label: "Edit customer", icon: "mdi:pencil", action: () => emit("edit") },
  // {
  //   label: "Delete customer",
  //   icon: "solar:trash-bin-trash-bold-duotone",
  //   class: "text-error",
  //   iconClass: "text-error",
  //   action: () => emit("delete"),
  // },
]);

function copyToClipboard(text, message) {
  if (!text) return;
  navigator.clipboard.writeText(text).then(() => {
    toast.success(message);
  });
}

const phoneDropdownItems = computed(() => [
  {
    label: props.customer?.phone || "N/A",
    icon: "Call",
    appendIcon: "solar:copy-bold-duotone",
    action: () => copyToClipboard(props.customer?.phone, "Phone number copied"),
  },
]);

const emailDropdownItems = computed(() => [
  {
    label: props.customer?.email || "N/A",
    icon: "Sms",
    appendIcon: "solar:copy-bold-duotone",
    action: () => copyToClipboard(props.customer?.email, "Email copied"),
  },
]);

const salesStore = useSalesStore();

const isLatest = computed(
  () =>
    salesStore.latestCustomer.id == props.customer.id &&
    salesStore.latestCustomer.timestamp > Date.now() - 60 * 1000,
);
</script>

<template>
  <div
    class="w-full bg-brand-50 border border-brand-200 px-2 py-2 rounded-xl cursor-pointer"
    :class="[{ relative: isLatest }, props.class]"
    @click="emit('view')"
  >
    <div class="flex items-center gap-2.5 text-left">
      <span class="h-12 w-12 rounded-lg bg-brand-200 flex items-center justify-center">
        <Icon icon="duo-icons:user" class="text-brand-500 h-8 w-8" />
      </span>
      <div class="text-sm flex-1 truncate">
        <h4 class="font-medium text-sm truncate mb-1">
          {{ (customer?.first_name + " " + customer?.last_name).trim() || "Unknown" }}
        </h4>
        <p class="text-brand-300 flex items-start gap-0.5">
          <!-- Email -->
          <Dropdown v-if="showEmail && customer?.email" :items="emailDropdownItems">
            <template #label>
              <AppIcon name="Sms" size="20" type="bulk" />
            </template>
          </Dropdown>

          <!-- Phone -->
          <Dropdown v-if="showPhone && customer?.phone" :items="phoneDropdownItems">
            <template #label>
              <AppIcon name="Call" size="20" type="bulk" />
            </template>
          </Dropdown>
          <span v-if="(showPhone && customer?.phone) || (showEmail && customer?.email)" class="me-1"
            >•</span
          >

          <span v-if="customer?.last_purchase && showLastPurchase" class="text-brand-300">
            {{ getSmartDateLabel(customer?.last_purchase) }}</span
          >
        </p>
      </div>
      <div v-if="showActions || showOrderCount" class="flex flex-col items-end justify-end gap-1">
        <Dropdown v-if="showActions" :items="menuItems" @toggle="emit('open:dropdown')" />

        <Chip
          v-if="showOrderCount"
          :label="`${customer?.lifetime_orders} order${customer?.lifetime_orders > 1 ? 's' : ''}`"
          dense
          variant="warning"
        />
      </div>
    </div>

    <span
      v-if="showActions && isLatest"
      class="absolute top-0.5 left-0 text-[10px] px-1 py-0.5 text-white bg-brand-500 rounded-lg animate-bounce"
    >
      New
    </span>
  </div>
</template>
