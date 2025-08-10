<script setup>
import { computed, ref } from "vue";
import SearchBar from "~/components/common/search-bar.vue";
import EmptyData from "~/components/dashboard/empty-data.vue";
import OrderCard from "~/components/dashboard/orders/order-card.vue";
import LoadingIcon from "~/components/common/loading-icon.vue";
import Tabs from "~/components/common/tabs.vue";
import { useGetPopupEventSales, useGetPopupEventById } from "~/composables/api/events";
import { useRoute, useRouter } from "vue-router";
// import { useGetOrderPaymentHistory } from "~/composables/api/sales/orders";
import { useUpdateOrder } from "~/composables/api/sales/orders";
import DeleteOrderModal from "~/components/dashboard/orders/delete-order-modal.vue";
import EditOrderDateModal from "~/components/dashboard/orders/edit-order-date-modal.vue";
import PaymentHistoryModal from "~/components/dashboard/orders/payment-history-modal.vue";
import UpdatePaymentModal from "~/components/dashboard/orders/update-payment-modal.vue";
import ShareOrderInvoiceModal from "~/components/dashboard/orders/share-order-invoice-modal.vue";
import MarkCompleteModal from "~/components/dashboard/orders/mark-complete-modal.vue";
import ReturnItemsModal from "~/components/dashboard/orders/return-items-modal.vue";
import OrderIssuesModal from "~/components/dashboard/orders/order-issues-modal.vue";
import AddIssueModal from "~/components/dashboard/orders/add-issue-modal.vue";
import ViewIssueModal from "~/components/dashboard/orders/view-issue-modal.vue";
import { toast } from "vue3-toastify";
import AppButton from "~/components/common/app-button.vue";
import EventHeaderBg from "~/assets/images/event-header-bg.png";
import EventCalendarIcon from "~/assets/icons/event-calendar-icon.vue";
import { formatEventDateRange } from "~/utilities/formatDate";

const searchValue = ref("");
const activeStatus = ref("all");
const selectedOrder = ref();
const selectedIssue = ref(null);

// UI States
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

const tabOptions = [
  { label: "All", value: "all" },
  { label: "Open", value: "open" },
  { label: "Paid", value: "paid" },
  { label: "Done", value: "done" },
];

const route = useRoute();
const router = useRouter();
const { data: eventSales, isPending, isFetching, refetch } = useGetPopupEventSales(route.params.id);
const { data: popEvt } = useGetPopupEventById(route.params.id);
const { mutate: updateOrder, isPending: isUpdating } = useUpdateOrder();
const hasLoaded = computed(() => !isPending.value && eventSales.value !== undefined);

const filteredSales = computed(() => {
  if (!Array.isArray(eventSales.value?.results)) return [];

  return eventSales.value?.results.filter((sale) => {
    const search = searchValue.value.trim().toLowerCase();
    const fullName = [sale.customer_info?.first_name, sale.customer_info?.last_name]
      .join(" ")
      .toLowerCase();
    const ref = sale.order_ref?.toLowerCase() || "";

    const matchesSearch = !search || fullName.includes(search) || ref.includes(search);

    let matchesStatus = true;

    switch (activeStatus.value) {
      case "open":
        matchesStatus = sale.fulfilled === 0;
        break;
      case "paid":
        matchesStatus = sale.payment_status === 1;
        break;
      case "done":
        matchesStatus = sale.fulfilled === 2;
        break;
      case "all":
      default:
        matchesStatus = true;
        break;
    }

    return matchesSearch && matchesStatus;
  });
});

// payment history
// const orderId = computed(() => selectedOrder.value?.id);
// const { data: paymentHistory, refetch: refetchPayment } = useGetOrderPaymentHistory(orderId);
// watch(() => selectedOrder.value, refetchPayment);

const handleEdit = (payload) => {
  updateOrder(
    { id: selectedOrder.value.id, payload },
    {
      onSuccess: () => {
        toast.success("Order updated successfully");
        refetch();
        showEditDate.value = false;
        showDelete.value = false;
      },
    },
  );
};
</script>

<template>
  <div>
    <!-- Empty State -->
    <EmptyData
      v-if="hasLoaded && eventSales?.length === 0"
      variant="order"
      title="No Sales Yet"
      subtitle="You have no pending sale from this event"
      :show-action="false"
    />

    <div v-else>
      <!-- Order List -->
      <section>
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
          class="px-4 py-6 mb-6 rounded-lg text-white"
          :style="`background: url('${EventHeaderBg}'); background-size: cover; background-position: center;`"
        >
          <h4 class="text-xl font-medium capitalize mb-1">{{ popEvt?.event_name }}</h4>
          <div class="flex items-center gap-2">
            <EventCalendarIcon />
            <p class="text-xs mt-1">
              {{ formatEventDateRange(popEvt?.start_date, popEvt?.end_date) }}
            </p>
          </div>
        </div>

        <div class="flex gap-1 items-center mb-2">
          <h3 class="text-base font-semibold">
            {{ tabOptions.find((x) => x.value === activeStatus).label }}
            Sales ({{ filteredSales.length || 0 }})
          </h3>
        </div>
        <SearchBar v-model="searchValue" placeholder="Search by customer or order ref" />

        <Tabs v-model="activeStatus" :tabs="tabOptions" equal class="mt-4" />

        <LoadingIcon v-if="isPending || isFetching" />

        <div v-else class="space-y-4">
          <OrderCard
            v-for="order in filteredSales"
            :key="order.id"
            :order="order"
            :is-popup="true"
            @open:dropdown="selectedOrder = order"
            @void="showDelete = true"
            @edit:date="showEditDate = true"
            @edit:payment="showPayment = true"
            @share="showShare = true"
            @complete="showComplete = true"
            @return="showReturn = true"
            @issue="showIssue = true"
          />
        </div>

        <EmptyData
          v-if="!filteredSales.length && (!isPending || !isFetching)"
          variant="order"
          title="No order"
          :subtitle="
            `You have no ${activeStatus !== 'all' ? activeStatus : ''} order to display`.trim()
          "
          :show-action="false"
        />
      </section>
    </div>

    <!-- Modals -->
    <DeleteOrderModal
      v-model="showDelete"
      :order="selectedOrder"
      :loading="isUpdating"
      @delete="handleEdit"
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
        showUpdatePayment = true;
        showPayment = false;
      "
    />
    <UpdatePaymentModal
      v-model="showUpdatePayment"
      :order="selectedOrder"
      @submit="
        showUpdatePayment = false;
        showPayment = true;
      "
    />
    <ShareOrderInvoiceModal v-model="showShare" :order="selectedOrder" />
    <MarkCompleteModal v-model="showComplete" :order="selectedOrder" @refresh="refetch" />
    <ReturnItemsModal v-model="showReturn" :order="selectedOrder" />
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
        showAddIssue = false;
        showIssue = true;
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
    />
  </div>
</template>
