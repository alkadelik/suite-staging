<script setup>
import { computed, ref, watch } from "vue";
import { toast } from "vue3-toastify";
import { formatNairaTruncated } from "~/utilities/formatNaira";
import { useSalesStore } from "~/stores/sales";
import {
  useGetOrders,
  useUpdateOrder,
  useGetOrdersSummary,
  useGetShipmentOrders,
  useDeleteOrder,
} from "~/composables/api/sales/orders";
import { Icon } from "@iconify/vue";
import { pluralize } from "~/utilities/pluralize";
import { useDebouncedRef } from "~/composables/useDebouncedRef";
import SearchBar from "~/components/common/search-bar.vue";
import EmptyData from "~/components/dashboard/empty-data.vue";
import SummaryCard from "~/components/dashboard/sales/summary-card.vue";
import OrderCard from "~/components/dashboard/orders/order-card.vue";
import OrderAnalyticsModal from "~/components/dashboard/orders/order-analytics-modal.vue";
import EditOrderDateModal from "~/components/dashboard/orders/edit-order-date-modal.vue";
import PaymentHistoryModal from "~/components/dashboard/orders/payment-history-modal.vue";
import UpdatePaymentModal from "~/components/dashboard/orders/update-payment-modal.vue";
import ShareOrderInvoiceModal from "~/components/dashboard/orders/share-order-invoice-modal.vue";
import MarkCompleteModal from "~/components/dashboard/orders/mark-complete-modal.vue";
import ReturnItemsModal from "~/components/dashboard/orders/return-items-modal.vue";
import OrderIssuesModal from "~/components/dashboard/orders/order-issues-modal.vue";
import AddIssueModal from "~/components/dashboard/orders/add-issue-modal.vue";
import ViewIssueModal from "~/components/dashboard/orders/view-issue-modal.vue";
import LoadingIcon from "~/components/common/loading-icon.vue";
import SelectInput from "~/components/common/select-input.vue";
import AppButton from "~/components/common/app-button.vue";
import Tabs from "~/components/common/tabs.vue";
import OrdersOnboardingModal from "~/components/dashboard/orders/orders-onboarding-modal.vue";
import { useOnboardingStore } from "~/stores/onboarding";
import OrderShipmentCard from "~/components/dashboard/orders/order-shipment-card.vue";
import VoidOrderModal from "~/components/dashboard/orders/void-order-modal.vue";
import DeleteOrderModal from "~/components/dashboard/orders/delete-order-modal.vue";

const summaryPeriodOptions = computed(() => [
  { label: "Today", value: "today" },
  { label: "This Month", value: "this_month" },
  { label: "This Year", value: "this_year" },
  { label: "All Time", value: "all" },
]);

// UI States
const showAnalytics = ref(false);
const showVoid = ref(false);
const showDelete = ref(false);
const showEditDate = ref(false);
const showPayment = ref(false);
const showUpdatePayment = ref(false);
const showShare = ref(false);
const showComplete = ref(false);
const showReturn = ref(false);
const showIssue = ref(false);
const showAddIssue = ref(false);
const showSingleIssue = ref(false);

// Filters and Orders
const searchValue = ref("");
const filters = ref({
  amount_min: "",
  amount_max: "",
  recipient: "",
  category: "",
  channel: "",
  search: "",
});
const page = ref(0);
const allPaginatedOrders = ref([]);

// Computed: Non-empty filters
const nonEmptyFilters = computed(() =>
  Object.fromEntries(Object.entries(filters.value).filter(([, value]) => value !== "")),
);

// Date ranges
const salesStore = useSalesStore();
const range = computed({
  get: () => salesStore.orderRange,
  set: (val) => salesStore.setOrderRange(val),
});

const period = computed(() => {
  const year = new Date().getFullYear();
  const month = new Date().getMonth() + 1;
  const thisMonthStart = `01-${String(month).padStart(2, "0")}-${year}`;
  const lastDay = new Date(year, month, 0).getDate();
  const thisMonthEnd = `${String(lastDay).padStart(2, "0")}-${String(month).padStart(2, "0")}-${year}`;
  const thisYearStart = `01-01-${year}`;
  const thisYearEnd = `31-12-${year}`;

  switch (range.value.value) {
    case "this_month":
      return { period: "month", start_date: thisMonthStart, end_date: thisMonthEnd };
    case "this_year":
      return { period: "custom", start_date: thisYearStart, end_date: thisYearEnd };
    case "all":
      return { period: "custom", start_date: "01-01-2000", end_date: thisYearEnd };
    default:
      return { period: range.value.value };
  }
});

const activeStatus = ref("all");

const tabOptions = [
  { label: "All", value: "all" },
  { label: "Paid", value: "paid" },
  { label: "Unpaid", value: "unpaid" },
  { label: "Voided", value: "voided" },
  { label: "Shipments", value: "shipments" },
  { label: "Fulfilled", value: "closed" },
  { label: "Ongoing", value: "open" },
  { label: "Returned", value: "returned" },
];

const debouncedSearch = useDebouncedRef(searchValue, 750, () => {
  page.value = 0;
  activeStatus.value = "all";
});

// Combine filters and period
const combinedFilters = computed(() => ({
  ...nonEmptyFilters.value,
  ...period.value,
  ...(activeStatus.value && !["all", "shipments"].includes(activeStatus.value)
    ? { status: activeStatus.value }
    : {}),
  ...(debouncedSearch.value ? { search: debouncedSearch.value } : {}),
  limit: 20,
  offset: page.value * 20,
}));

const combinedSummaryFilters = computed(() => ({ ...nonEmptyFilters.value, ...period.value }));

// Computed enabled flags for API calls
const isOrdersEnabled = computed(() => activeStatus.value !== "shipments");
const isShipmentsEnabled = computed(() => activeStatus.value === "shipments");

// API Calls
const {
  data: allOrders,
  isPending: loading,
  isFetching,
  refetch,
} = useGetOrders(combinedFilters, isOrdersEnabled);

const {
  data: ordersSummary,
  isPending: loadingSummary,
  refetch: refetchSummary,
} = useGetOrdersSummary(combinedSummaryFilters);

const { data: orderShipments } = useGetShipmentOrders({}, isShipmentsEnabled);

const { mutate: updateOrder, isPending: isUpdating } = useUpdateOrder();
const { mutate: deleteOrder, isPending: isDeleting } = useDeleteOrder();

// Append new orders to list when data changes
watch(
  () => allOrders.value?.results,
  (newOrders) => {
    if (newOrders) {
      if (page.value === 0) {
        allPaginatedOrders.value = [...newOrders]; // Reset if first page
      } else {
        allPaginatedOrders.value = [...allPaginatedOrders.value, ...newOrders]; // Append
      }
    }
  },
  { immediate: true },
);

const formattedOrdersList = computed(() => {
  // Find the latest order (not more than 1 min ago)
  const latestOrder = allPaginatedOrders.value.find(
    (ord) =>
      ord.order_ref === salesStore.latestOrder.id &&
      salesStore.latestOrder.timestamp > Date.now() - 60 * 1000,
  );
  if (!latestOrder) return allPaginatedOrders.value;
  // Move the latest order to the top
  const otherOrders = allPaginatedOrders.value.filter((x) => x.id !== latestOrder.id);
  return [latestOrder, ...otherOrders];
});

const handleLoadMore = () => {
  if (allOrders.value?.next) {
    page.value += 1;
  } else {
    toast.info("Last Page");
  }
};

const selectedOrder = ref(null);

// Handle Order Editing
const handleEdit = (payload) => {
  updateOrder(
    { id: selectedOrder.value.id, payload },
    {
      onSuccess: () => {
        toast.success("Order updated successfully");
        handleRefresh();
        showEditDate.value = false;
        showVoid.value = false;
      },
    },
  );
};

const handleDelete = () => {
  deleteOrder(selectedOrder.value.id, {
    onSuccess: () => {
      toast.success("Order deleted successfully");
      handleRefresh();
      showDelete.value = false;
    },
  });
};

// Summary Stats
const summaryStats = computed(() => [
  {
    label: `Total ${pluralize("Order", ordersSummary.value?.total_orders)}`,
    value: ordersSummary.value?.total_orders || 0,
    icon: "icon-park-solid:shopping-bag",
    color: "text-orange-400",
  },
  {
    label: "Total volume",
    value: formatNairaTruncated(ordersSummary.value?.total_volume),
    icon: "uim:graph-bar",
    color: "text-blue-600",
  },
  {
    label: pluralize("Customer", ordersSummary.value?.total_unique_customers),
    value: ordersSummary.value?.total_unique_customers || 0,
    icon: "duo-icons:user",
    color: "text-purple-600",
  },
  {
    label: `Fulfilled ${pluralize("Order", ordersSummary.value?.total_fulfilled)}`,
    value: ordersSummary.value?.total_fulfilled || 0,
    icon: "mdi:truck-check",
    color: "text-brand-500",
  },
]);

const selectedIssue = ref(null);

const handleRefresh = () => {
  page.value = 0;
  refetch();
  refetchSummary();
};

const currentOutstanding = ref(0);
const onboardingStore = useOnboardingStore();
</script>

<template>
  <div>
    <!-- Header -->
    <div class="flex justify-between items-end mb-4">
      <AppButton variant="text" label="More Analytics" @click="showAnalytics = true" />
      <SelectInput
        v-model="range"
        dense
        placeholder="Select Range"
        :options="summaryPeriodOptions"
      />
    </div>

    <OrdersOnboardingModal :show-modal="onboardingStore.createFirstOrder" />

    <!-- Empty State -->
    <EmptyData
      v-if="!loading && allOrders?.count === 0 && activeStatus === 'all' && !searchValue"
      variant="order"
      title="No Orders"
      subtitle="You have no pending orders"
      :show-action="false"
    />

    <div v-else>
      <!-- Summary Cards -->
      <SummaryCard :items="summaryStats" :loading="loadingSummary" />

      <!-- Order List -->
      <section class="mt-6">
        <h3 class="text-base font-semibold mb-2">
          {{ tabOptions.find((x) => x.value === activeStatus).label }}
          {{ pluralize("Order", allOrders?.count || 0) }} ({{ allOrders?.count || 0 }})
        </h3>
        <SearchBar v-model="searchValue" placeholder="Search by Customer or Order #" />

        <Tabs v-if="!searchValue" v-model="activeStatus" :tabs="tabOptions" class="mt-4" />

        <LoadingIcon v-if="(loading || isFetching) && !page && isOrdersEnabled" />

        <div v-else class="space-y-4" :class="{ 'mt-4': searchValue }">
          <template v-if="isOrdersEnabled && allOrders?.count > 0">
            <OrderCard
              v-for="order in formattedOrdersList"
              :key="'order-' + order.id"
              :order="order"
              @open:dropdown="selectedOrder = order"
              @void="showVoid = true"
              @delete="showDelete = true"
              @edit:date="showEditDate = true"
              @edit:payment="showPayment = true"
              @open:paid="showUpdatePayment = true"
              @share="showShare = true"
              @complete="showComplete = true"
              @return="showReturn = true"
              @issue="showIssue = true"
            />
          </template>
          <template v-if="activeStatus === 'shipments' && allOrders?.count > 0">
            <OrderShipmentCard
              v-for="shipment in orderShipments"
              :key="'shipment-' + shipment.id"
              :order="shipment"
            />
          </template>
        </div>

        <div
          v-if="allOrders?.next || ((loading || isFetching) && page > 0)"
          class="flex justify-center mt-4"
        >
          <AppButton
            variant="tonal"
            label="Load More"
            small
            :loading="loading && !!page"
            class="w-2/3 sm:w-1/2 md:w-1/3"
            @click="handleLoadMore"
          />
        </div>

        <div
          v-if="allOrders?.count === 0 && (activeStatus !== 'all' || searchValue)"
          class="flex flex-col justify-center items-center gap-1 py-4"
        >
          <Icon icon="solar:sad-circle-bold-duotone" class="text-brand-300 h-14 w-14" />
          <p v-if="searchValue" class="text-sm text-brand-400">No order matches the search</p>
          <p v-else class="text-sm text-brand-400">
            No {{ activeStatus }} {{ pluralize("order", allOrders?.count || 0) }} found
          </p>
        </div>
      </section>
    </div>

    <!-- Modals -->
    <OrderAnalyticsModal v-model="showAnalytics" :items="summaryStats" />
    <VoidOrderModal
      v-model="showVoid"
      :order="selectedOrder"
      :loading="isUpdating"
      @void="handleEdit"
    />
    <DeleteOrderModal
      v-model="showDelete"
      :order="selectedOrder"
      :loading="isDeleting"
      @delete="handleDelete"
    />
    <EditOrderDateModal
      v-model="showEditDate"
      :loading="isUpdating"
      :order-date="selectedOrder?.order_date"
      @submit="handleEdit"
    />
    <PaymentHistoryModal
      v-model="showPayment"
      :order="selectedOrder"
      @add="
        (outstanding) => {
          currentOutstanding = outstanding;
          showUpdatePayment = true;
          showPayment = false;
        }
      "
    />
    <UpdatePaymentModal
      v-model="showUpdatePayment"
      :order="selectedOrder"
      :outstanding="currentOutstanding"
      @submit="
        async () => {
          await handleRefresh();
          showUpdatePayment = false;
          showPayment = true;
        }
      "
    />
    <ShareOrderInvoiceModal v-model="showShare" :order="selectedOrder" />
    <MarkCompleteModal v-model="showComplete" :order="selectedOrder" @refresh="handleRefresh" />
    <ReturnItemsModal v-model="showReturn" :order="selectedOrder" @refresh="handleRefresh" />
    <OrderIssuesModal
      v-model="showIssue"
      :order="selectedOrder"
      @add="
        showAddIssue = true;
        showIssue = false;
      "
      @view="
        (d) => {
          selectedIssue = d;
          showSingleIssue = true;
          showIssue = false;
        }
      "
    />
    <AddIssueModal
      :id="selectedOrder?.id"
      v-model="showAddIssue"
      @submit="
        () => {
          showAddIssue = false;
          showIssue = true;
          handleRefresh();
        }
      "
    />
    <ViewIssueModal
      v-model="showSingleIssue"
      :issue="selectedIssue"
      @close="
        showSingleIssue = false;
        showIssue = false;
      "
      @back="
        showSingleIssue = false;
        showIssue = true;
      "
      @refresh="handleRefresh"
    />
  </div>
</template>
