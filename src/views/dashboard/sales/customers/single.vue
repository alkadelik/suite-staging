<script setup>
import { Icon } from "@iconify/vue";
import { useRoute } from "vue-router";
import { computed, ref } from "vue";
import { toast } from "vue3-toastify";
import { useGetSingleCustomer, useUpdateCustomer } from "~/composables/api/sales/customers";
import AddCustomerModal from "~/components/dashboard/customers/add-customer-modal.vue";
import SummaryCard from "~/components/dashboard/sales/summary-card.vue";
// import Tabs from "~/components/common/tabs.vue";
import { formatDate } from "~/utilities/formatDate";
import LoadingIcon from "~/components/common/loading-icon.vue";
import OrderCard from "~/components/dashboard/orders/order-card.vue";
import AppIcon from "~/components/common/app-icon.vue";
import { formatNaira } from "~/utilities/formatNaira";

const route = useRoute();
const showEdit = ref(false);
const activeStatus = ref("orders");

const { data: customer, isPending, isFetching, refetch } = useGetSingleCustomer(route.params.id);

// Update customer logic
const { mutate: updateCustomer, isPending: isUpdating } = useUpdateCustomer();
const handleUpdateCustomer = (payload) => {
  updateCustomer(
    { id: route.params.id, payload },
    {
      onSuccess: () => {
        refetch();
        showEdit.value = false;
        toast.success("Customer updated successfully");
      },
    },
  );
};

// Summary statistics
const summaryStats = computed(() => [
  {
    label: "Total Orders",
    value: customer.value?.lifetime_orders || 0,
    icon: "solar:tag-bold-duotone",
    color: "text-brand-500",
  },
  {
    label: "Total Spent",
    value: formatNaira(customer.value?.net_spend),
    icon: "Money",
    color: "text-brand-500",
  },
  // {
  //   label: "Last Order Date",
  //   value: customer.value?.lifetime_orders || "7 days ago",
  //   icon: "ChartSquare",
  //   color: "text-indigo-500",
  // },
  { label: "Total Credit", value: formatNaira(0), icon: "Money", color: "text-maroon" },
  {
    label: "Total Returns",
    value: 0,
    icon: "ConvertCard",
    color: "text-maroon",
    valueTag: "0%",
    valueTagClass: "!bg-brand-500/20 !text-brand-500",
  },
  // { label: "Cart Abandons", value: "0", icon: "BagTimer", color: "text-purple-500" },
  // {
  //   label: "Buying Pattern",
  //   value: "0",
  //   icon: "BagTimer",
  //   color: "text-purple-500",
  // },
]);

// Customer details
const customerDetails = computed(() =>
  [
    {
      icon: "Location",
      label: "Address 1",
      value: customer.value?.line1,
    },
    customer.value?.line2
      ? { icon: "Location", label: "Address 2", value: customer.value?.line2 }
      : null,
    {
      icon: "solar:city-bold-duotone",
      label: "City / State",
      value:
        customer.value?.city || customer.value?.state
          ? `${customer.value?.city || "-"} / ${customer.value?.state || "-"}`
          : null,
    },
    {
      icon: "Cake",
      label: "Date of Birth",
      value: customer.value?.dob ? formatDate(customer.value?.dob) : null,
    },
    {
      icon: "Instagram",
      label: "Instagram",
      value: customer.value?.instagram,
    },
  ].filter(Boolean),
);

// const tabOptions = [
//   { label: `Orders (${customer.value?.lifetime_orders || 0})`, value: "orders" },
//   { label: "Cart History", value: "cart_history" },
// ];
</script>

<template>
  <LoadingIcon v-if="isPending || isFetching" />

  <div v-else>
    <div class="w-full bg-brand-500 text-white px-2 py-2 rounded-xl mb-6">
      <div class="flex gap-2.5 text-left">
        <span class="h-12 w-12 rounded-lg bg-brand-200 flex items-center justify-center">
          <Icon icon="duo-icons:user" class="text-brand-500 h-8 w-8" />
        </span>
        <div class="text-sm flex-1 truncate">
          <h4 class="font-medium text-sm truncate mb-1">
            {{ (customer?.first_name + " " + customer?.last_name).trim() || "Unknown" }}
          </h4>
          <p class="text-brand-100 flex items-start gap-2">
            <!-- Email -->
            <span class="flex gap-1">
              <AppIcon name="Sms" size="20" type="bulk" />
              {{ customer?.email || "N/A" }}
            </span>

            <!-- Phone -->
            <span class="flex gap-1">
              <AppIcon name="Call" size="20" type="bulk" />
              {{ customer?.phone || "N/A" }}
            </span>
          </p>
        </div>
        <!-- Edit Button -->
        <Icon
          icon="ph:pencil-line-duotone"
          class="h-5 w-5 cursor-pointer"
          @click="showEdit = true"
        />
      </div>
    </div>

    <!-- Customer Info -->
    <!-- <div class="flex flex-col items-center justify-center gap-1.5 mb-4">
      <span class="h-20 w-20 rounded-lg bg-brand-200 flex items-center justify-center">
        <Icon icon="duo-icons:user" class="text-brand-500 h-14 w-14" />
      </span>
      <h3 class="text-lg font-semibold text-center">
        {{ (customer?.first_name + " " + customer?.last_name).trim() || "Unknown" }}
      </h3>
    </div> -->

    <!-- Summary Card -->
    <SummaryCard :items="summaryStats" />

    <!-- Customer Details -->
    <div class="mt-4 mb-4 text-sm">
      <div
        v-for="(item, v) in customerDetails"
        :key="v"
        class="flex justify-between gap-1 py-2.5 items-start"
      >
        <div class="inline-flex gap-2 items-center text-brand-400 min-w-32">
          <component
            :is="item.icon?.includes(':') ? Icon : AppIcon"
            v-if="item.icon"
            :icon="item.icon"
            :name="item.icon"
            :size="20"
            class="text-brand-300 h-5 w-5"
            :class="item.iconClass"
          />
          <p>{{ item.label }}</p>
        </div>
        <span class="text-right font-medium">
          {{ item.value || "--" }}
        </span>
      </div>
    </div>

    <!-- <Tabs v-model="activeStatus" :tabs="tabOptions" class="mt-4" /> -->

    <div v-if="activeStatus === 'orders'">
      <div v-if="customer?.lifetime_orders" class="mb-6">
        <h4 class="font-semibold mb-2">Recent Orders ({{ customer?.lifetime_orders }})</h4>
        <div class="space-y-6">
          <OrderCard
            v-for="order in customer?.latest_orders"
            :key="order.id"
            :order="order"
            :show-actions="false"
          />
        </div>
      </div>
      <div v-else class="py-4"><p>No orders made from this customer yet.</p></div>
    </div>

    <!-- Edit Customer Modal -->
    <AddCustomerModal
      v-model="showEdit"
      :edit="true"
      :item="customer || {}"
      :loading="isUpdating"
      @submit="handleUpdateCustomer"
    />
  </div>
</template>
