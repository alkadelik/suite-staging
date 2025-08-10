<script setup>
import { Icon } from "@iconify/vue";
import { computed, ref } from "vue";
import AppButton from "~/components/common/app-button.vue";
import Chip from "~/components/common/chip.vue";
import Modal from "~/components/common/modal.vue";
import SummaryCard from "~/components/dashboard/sales/summary-card.vue";
import { useGetPopupEventById, useGetPopupEventSummary } from "~/composables/api/events";
import { useRoute, useRouter } from "vue-router";
import { useAuthStore } from "~/stores/auth";
import { toast } from "vue3-toastify";
import { formatEventDateRange } from "~/utilities/formatDate";
import EventCalendarIcon from "~/assets/icons/event-calendar-icon.vue";
import EventHeaderBg from "~/assets/images/event-header-bg.png";

const route = useRoute();
const router = useRouter();
const { user } = useAuthStore();

const { data: popEvt } = useGetPopupEventById(route.params.id);
const { data: popEvtSummary } = useGetPopupEventSummary(route.params.id);

const eventUrl = computed(
  () =>
    `popcart.leyyow.com/${user?.store?.slug}/events/${popEvt.value?.event_slug}/${route.params.id}`,
);

const onCopy = () => {
  navigator.clipboard
    .writeText("https://" + eventUrl.value)
    .then(() => toast.success("Copied to clipboard!"))
    .catch(() => toast.error("Failed to copy."));
};

const summaryStats = computed(() => {
  const { total_sales, no_of_sales, no_of_customers, low_stock } =
    popEvtSummary.value?.summary || {};

  return [
    {
      label: "Total Sales",
      value: total_sales || 0,
      icon: "solar:shop-bold-duotone",
      color: "text-pink-600",
    },
    {
      label: "No. of Sales",
      value: no_of_sales || 0,
      icon: "solar:wallet-money-bold-duotone",
      color: "text-cyan-500",
    },
    {
      label: "No. of Customers",
      value: no_of_customers || 0,
      icon: "solar:shop-bold-duotone",
      color: "text-purple-600",
    },
    {
      label: "Total Products",
      value: popEvt.value?.products_count || 0,
      icon: "uim:box",
      color: "text-brand-500",
    },
    {
      label: "Low Stock",
      value: low_stock || 0,
      icon: "solar:graph-down-bold-duotone",
      color: "text-yellow-600",
    },
  ];
});

const showQrCode = ref(false);
</script>

<template>
  <div>
    <div class="flex items-center justify-between gap-2 mb-4">
      <div class="flex gap-1 items-center">
        <AppButton
          variant="text"
          :icon="'solar:square-arrow-left-bold-duotone'"
          small
          icon-class="!h-7 !w-7 !text-brand-400"
          @click="router.push('/dashboard/sales/events')"
        />
        <p class="text-xs font-bold">Back to events</p>
      </div>
    </div>

    <div
      class="p-3 mb-6 rounded-lg text-white"
      :style="`background: url('${EventHeaderBg}'); background-size: cover; background-position: center;`"
    >
      <div class="flex justify-between items-center gap-2 mb-4">
        <div class="flex items-center gap-2">
          <EventCalendarIcon />
          <p class="text-xs">{{ formatEventDateRange(popEvt?.start_date, popEvt?.end_date) }}</p>
        </div>

        <Chip
          variant="success"
          dense
          class="flex gap-1 items-center cursor-pointer"
          @click="showQrCode = true"
        >
          <Icon icon="solar:qr-code-bold-duotone" /> QR Code
        </Chip>
      </div>
      <h3 class="text-2xl font-medium capitalize">{{ popEvt?.event_name }}</h3>
      <div class="flex gap-2 text-sm pr-8 font-medium text-brand-300 truncate">
        <p class="truncate">{{ eventUrl }}</p>
        <button type="button" @click="onCopy">
          <Icon icon="solar:copy-bold-duotone" class="h-4 w-4 text-brand-300" />
        </button>
      </div>
    </div>

    <SummaryCard :items="summaryStats" />

    <h2 class="text-base font-bold mb-2 mt-6">Payment Channels</h2>

    <table
      v-if="popEvtSummary?.payment_providers?.length"
      class="table-auto border-collapse w-full border border-brand-200 bg-brand-50 rounded-md"
      cellpadding="8"
    >
      <thead>
        <tr class="text-sm text-brand-300 bg-white">
          <th class="px-2 py-2 border border-brand-200 font-medium">Channels</th>
          <th class="px-2 py-2 border border-brand-200 font-medium">Number</th>
          <th class="px-2 py-2 border border-brand-200 font-medium">Amount</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(provider, n) in popEvtSummary?.payment_providers" :key="n" class="text-sm">
          <td class="px-2 py-2.5 border border-brand-200 capitalize">{{ provider.provider }}</td>
          <td class="px-2 py-2.5 border border-brand-200">{{ provider.number }}</td>
          <td class="px-2 py-2.5 border border-brand-200">
            {{ provider.amount }}
          </td>
        </tr>
      </tbody>
    </table>
    <div v-else class="p-3 text-sm text-brand-300 text-center">
      No sales made yet for this event
    </div>

    <!--  -->
    <Modal :open="showQrCode" title="Barcode" @update:open="showQrCode = false">
      <div class="flex flex-col items-center justify-center gap-2 text-center">
        <div class="flex gap-2 text-sm font-medium text-brand-300 truncate">
          <p class="truncate">https://{{ eventUrl }}</p>
          <button type="button" @click="onCopy">
            <Icon icon="solar:copy-bold-duotone" class="h-4 w-4 text-brand-500" />
          </button>
        </div>
        <img class="h-56 w-56 rounded-lg bg-white mb-1" :src="popEvt?.qr_code" />
        <p class="text-sm">Shoppers can scan the code to visit your store during the event.</p>
        <AppButton variant="outlined" label="Download Barcode" class="w-full mt-4" />
      </div>
    </Modal>
  </div>
</template>
