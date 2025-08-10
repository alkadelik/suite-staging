<script setup>
import { computed, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { toast } from "vue3-toastify";
import AppButton from "~/components/common/app-button.vue";
import LoadingIcon from "~/components/common/loading-icon.vue";
import SearchBar from "~/components/common/search-bar.vue";
import AddCustomerModal from "~/components/dashboard/customers/add-customer-modal.vue";
import CustomerCard from "~/components/dashboard/customers/customer-card.vue";
import DeleteCustomerModal from "~/components/dashboard/customers/delete-customer-modal.vue";
import EmptyData from "~/components/dashboard/empty-data.vue";
import {
  useDeleteCustomer,
  useGetCustomers,
  useUpdateCustomer,
  useExportCustomers,
} from "~/composables/api/sales/customers";
import { useSalesStore } from "~/stores/sales";
import { Icon } from "@iconify/vue";
import { useDebouncedRef } from "~/composables/useDebouncedRef";
import SelectInput from "~/components/common/select-input.vue";
import SummaryCard from "~/components/dashboard/sales/summary-card.vue";
import CustomerAnalyticsModal from "~/components/dashboard/customers/customer-analytics-modal.vue";
// import Tabs from "~/components/common/tabs.vue";
import ExportCustomersModal from "~/components/dashboard/customers/export-customers-modal.vue";

const router = useRouter();
const salesStore = useSalesStore();

const showAnalytics = ref(false);
const showEdit = ref(false);
const showDelete = ref(false);
const selectedCustomer = ref(null);
const searchValue = ref("");
const page = ref(0);
const allPaginatedCustomers = ref([]);
const activeStatus = ref("customers");
const customerSummary = ref(0);
const showExportCustomers = ref(false);

// const tabOptions = [
//   { label: "Customers", value: "customers" },
//   { label: "Abandoned Carts", value: "abandoned_carts" },
// ];

const debouncedSearch = useDebouncedRef(searchValue, 750, () => {
  page.value = 0;
});

// Date ranges
const range = computed({
  get: () => salesStore.orderRange,
  set: (val) => salesStore.setOrderRange(val),
});

// eslint-disable-next-line no-unused-vars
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

const combinedFilters = computed(() => ({
  ...(debouncedSearch.value ? { search: debouncedSearch.value } : {}),
  limit: 20,
  offset: page.value * 20,
}));

const { data: allCustomers, isPending, isFetching, refetch } = useGetCustomers(combinedFilters);

const summaryStats = computed(() => [
  {
    label: `Total Customers`,
    value: allCustomers?.value?.count || 0,
    icon: "BagHappy",
    color: "text-orange-400",
  },
  {
    label: "Unique Visitors",
    value: customerSummary.value?.total_unique_customers || 0,
    icon: "solar:shop-bold-duotone",
    color: "text-purple-600",
  },
  {
    label: `Returning Visitors`,
    value: customerSummary.value?.total_orders || 0,
    icon: "BagHappy",
    color: "text-orange-400",
  },
  {
    label: "Abandoned Carts",
    value: customerSummary.value?.total_unique_customers || 0,
    icon: "solar:shop-bold-duotone",
    color: "text-purple-600",
  },
]);

const summaryPeriodOptions = computed(() => [
  { label: "Today", value: "today" },
  { label: "This Month", value: "this_month" },
  { label: "This Year", value: "this_year" },
  { label: "All Time", value: "all" },
]);

// API mutations
const { mutate: updateCustomer, isPending: isUpdating } = useUpdateCustomer();
const { mutate: deleteCustomer, isPending: isDeleting } = useDeleteCustomer();

// methods & handlers
const handleUpdateCustomer = (payload) => {
  updateCustomer(
    { id: selectedCustomer.value.id, payload },
    {
      onSuccess: (res) => {
        toast.success("Customer updated successfully");
        salesStore.updateCustomer(res);
        showEdit.value = false;
        refetch();
      },
    },
  );
};

const handleDeleteCustomer = () => {
  deleteCustomer(selectedCustomer.value.id, {
    onSuccess: () => {
      toast.success("Customer deleted successfully");
      salesStore.removeCustomer(selectedCustomer.value.id);
      showDelete.value = false;
    },
  });
};

// Append new customers to list when data changes
watch(
  () => allCustomers.value?.results,
  (newCustomers) => {
    if (newCustomers && newCustomers.length) {
      if (page.value === 0) {
        allPaginatedCustomers.value = [...newCustomers];
      } else {
        allPaginatedCustomers.value = [...allPaginatedCustomers.value, ...newCustomers];
      }
    } else {
      allPaginatedCustomers.value = [];
    }
  },
  { immediate: true },
);

watch(
  () => salesStore.latestCustomer.id,
  () => {
    refetch();
  },
  { immediate: true },
);

const handleLoadMore = () => {
  if (allCustomers.value?.next) {
    page.value += 1;
  } else {
    toast.info("Last Page");
  }
};

const { mutate: exportCustomers, isPending: exportingCustomers } = useExportCustomers();
const handleExportCustomers = (form) => {
  exportCustomers(
    {
      ...form,
      period: form.period.value,
      fields: form.fields.map((field) => field.value),
      // start_date: period.value.start_date,
      // end_date: period.value.end_date,
    },
    {
      onSuccess: () => {
        toast.success("Export request sent to your email");
        showExportCustomers.value = false;
      },
      onError: (error) => {
        toast.error(error.message || "Failed to export customers");
      },
    },
  );
};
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

    <!-- Empty state -->
    <EmptyData
      v-if="!isPending && !allCustomers?.results?.length && !searchValue"
      variant="customer"
      title="No Customers"
      subtitle="You have no saved customers yet."
      :show-action="false"
    />

    <!-- Customers List -->
    <section v-else>
      <!-- Summary Cards -->
      <SummaryCard :items="summaryStats.slice(0, 2)" :loading="false" />

      <h3 class="text-base font-semibold mb-2 mt-4">All Customers ({{ allCustomers?.count }})</h3>
      <div class="flex gap-2 mb-4">
        <SearchBar v-model="searchValue" placeholder="Search by name or email..." />
        <button
          class="bg-white rounded-lg p-3 border-brand-200 border"
          @click="showExportCustomers = true"
        >
          <div class="bg-brand-200 rounded-sm">
            <Icon
              icon="material-symbols:arrow-outward-rounded"
              width="16"
              height="16"
              class="text-brand-300"
            />
          </div>
        </button>
      </div>

      <!-- <Tabs v-model="activeStatus" :tabs="tabOptions" class="mt-4" /> -->

      <LoadingIcon v-if="isPending && isFetching" />

      <div v-if="activeStatus === 'customers'">
        <div class="space-y-4">
          <CustomerCard
            v-for="(customer, index) in allPaginatedCustomers"
            :key="index"
            :customer="customer"
            @open:dropdown="selectedCustomer = customer"
            @delete="showDelete = true"
            @edit="
              showEdit = true;
              isEditing = true;
            "
            @view="() => router.push(`/dashboard/sales/customers/${customer.id}`)"
          />
        </div>

        <div v-if="allCustomers?.next" class="flex justify-center mt-4">
          <AppButton
            variant="tonal"
            label="Load More"
            small
            :disabled="!allCustomers?.next"
            class="w-2/3 sm:w-1/2 md:w-1/3"
            :loading="isPending || isFetching"
            @click="handleLoadMore"
          />
        </div>

        <div
          v-if="
            searchValue &&
            !allPaginatedCustomers.length &&
            !allProducts?.results?.length &&
            !isPending
          "
          class="flex flex-col justify-center items-center gap-1 py-4"
        >
          <Icon icon="solar:sad-circle-bold-duotone" class="text-brand-300 h-14 w-14" />
          <p class="text-sm text-brand-400">No customer matches the search</p>
        </div>
      </div>
    </section>

    <!-- Modals -->
    <CustomerAnalyticsModal v-model="showAnalytics" :items="summaryStats" />
    <ExportCustomersModal
      v-model="showExportCustomers"
      :loading="exportingCustomers"
      @submit="handleExportCustomers"
    />
    <AddCustomerModal
      v-model="showEdit"
      :edit="showEdit"
      :item="selectedCustomer"
      :loading="isUpdating"
      @submit="handleUpdateCustomer"
    />
    <DeleteCustomerModal
      v-model="showDelete"
      :customer="selectedCustomer"
      :loading="isDeleting"
      @delete="handleDeleteCustomer"
    />
  </div>
</template>
