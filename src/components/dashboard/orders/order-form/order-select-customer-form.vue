<script setup>
import { computed, ref, watch } from "vue";
import AlertBox from "~/components/common/alert-box.vue";
import AppButton from "~/components/common/app-button.vue";
import AddCustomerModal from "../../customers/add-customer-modal.vue";
import { useCreateCustomer, useGetCustomers } from "~/composables/api/sales/customers";
import { toast } from "vue3-toastify";
import { useSalesStore } from "~/stores/sales";
import CustomerCard from "../../customers/customer-card.vue";
import LoadingIcon from "~/components/common/loading-icon.vue";
import SearchBar from "~/components/common/search-bar.vue";
import { useDebouncedRef } from "~/composables/useDebouncedRef";
import OrderSelectCustomerFormOnboarding from "./order-select-customer-form-onboarding.vue";
import { useOnboardingStore } from "~/stores/onboarding";

const onboardingStore = useOnboardingStore();

defineProps({ selected: Number });
const emit = defineEmits(["select", "next", "prev"]);

const showAddCustomer = ref(false);
const searchCustomer = ref("");
const pageCus = ref(0);

const debouncedSearch = useDebouncedRef(searchCustomer, 750, () => {
  pageCus.value = 0;
});

const combinedCusFilters = computed(() => ({
  limit: 100,
  offset: pageCus.value * 100,
  ...(debouncedSearch.value ? { search: debouncedSearch.value } : {}),
}));

const {
  data: allCustomers,
  isPending: isPendingCustomer,
  refetch: refetchCustomers,
} = useGetCustomers(combinedCusFilters);

const salesStore = useSalesStore();

// ADDING A CUSTOMER
const { mutate: createCustomer, isPending: isCreatingCustomer } = useCreateCustomer();
const handleAddCustomer = (payload) => {
  createCustomer(payload, {
    onSuccess: ({ data }) => {
      toast.success("Customer added successfully");
      salesStore.setLatestCustomer({ id: data.customer.id, timestamp: Date.now() });
      emit("select", data.customer);
      showAddCustomer.value = false;
      refetchCustomers();
    },
  });
};

const allPaginatedCustomers = ref([]);

// Append new customers to list when data changes
watch(
  () => allCustomers.value?.results,
  (newCustomers) => {
    if (newCustomers && newCustomers.length) {
      if (pageCus.value === 0) {
        allPaginatedCustomers.value = [...newCustomers];
      } else {
        allPaginatedCustomers.value = [...allPaginatedCustomers.value, ...newCustomers];
      }
    }
  },
  { immediate: true },
);

const handleLoadMoreCus = () => {
  if (allCustomers.value?.next) {
    pageCus.value += 1;
  } else {
    toast.info("Last Page");
  }
};
</script>

<template>
  <div>
    <AlertBox label="Select Customer" text="Who placed this order?" />

    <OrderSelectCustomerFormOnboarding :show-modal="onboardingStore.createFirstOrder" />

    <LoadingIcon v-if="isPendingCustomer && !searchCustomer" />

    <section v-else class="mt-4 pb-14">
      <div class="flex justify-between items-center mb-3">
        <h3 class="font-medium">All Customers ({{ allCustomers?.count }})</h3>
        <AppButton icon="mdi:plus" small label="New Customer" @click="showAddCustomer = true" />
      </div>
      <SearchBar v-model="searchCustomer" placeholder="Find a customer..." />
      <div class="space-y-4 mt-4">
        <div
          v-for="customer in allPaginatedCustomers"
          :key="customer.id"
          class="flex gap-4 cursor-pointer"
          @click="emit('select', customer)"
        >
          <CustomerCard
            :show-actions="false"
            :show-order-count="false"
            :show-phone="false"
            :show-email="false"
            :show-last-purchase="false"
            :customer="customer"
            :class="{
              'bg-brand-50 border-brand-500': selected === customer.id,
            }"
          />
        </div>
      </div>

      <div v-if="allCustomers?.next" class="flex justify-center mt-4">
        <AppButton
          variant="tonal"
          label="See More"
          small
          :disabled="!allCustomers?.next"
          class="w-2/3 sm:w-1/2 md:w-1/3"
          :loading="isPendingCustomer"
          @click="handleLoadMoreCus"
        />
      </div>
    </section>

    <div class="bg-brand-100 border-t border-brand-200 fixed bottom-0 w-full p-2 -left-0 mt-4">
      <div class="flex gap-2">
        <AppButton
          label="Back"
          icon="bi:arrow-left"
          class="w-1/3"
          variant="outlined"
          @click="emit('prev')"
        />

        <AppButton
          label="Next"
          :disabled="!selected"
          icon="bi:arrow-right"
          class="w-2/3 flex-row-reverse"
          @click="emit('next')"
        />
      </div>
    </div>

    <!--  -->
    <AddCustomerModal
      v-model="showAddCustomer"
      :loading="isCreatingCustomer"
      @submit="handleAddCustomer"
    />
  </div>
</template>
