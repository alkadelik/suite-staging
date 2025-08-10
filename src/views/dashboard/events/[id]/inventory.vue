<script setup>
import { computed, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import SearchBar from "~/components/common/search-bar.vue";
import EmptyData from "~/components/dashboard/empty-data.vue";
import AppButton from "~/components/common/app-button.vue";
import FilterProductModal from "~/components/dashboard/inventory/filter-product-modal.vue";
import LoadingIcon from "~/components/common/loading-icon.vue";
import { Icon } from "@iconify/vue";
import { useGetPopupEventProducts, useGetPopupEventById } from "~/composables/api/events";
import EventInventoryCard from "~/components/dashboard/events/event-inventory-card.vue";
import EventHeaderBg from "~/assets/images/event-header-bg.png";
import EventCalendarIcon from "~/assets/icons/event-calendar-icon.vue";
import { formatEventDateRange } from "~/utilities/formatDate";

const route = useRoute();
const router = useRouter();

const searchValue = ref("");
const selectedProduct = ref(null);
const showFilterModal = ref(false);
const filteredParams = ref("");
const filters = ref({ max_price: "", min_price: "", has_variant: "" });

const nonEmptyFilters = computed(() =>
  Object.fromEntries(Object.entries(filters.value).filter(([, value]) => value !== "")),
);

const { data: allProducts, isPending, refetch } = useGetPopupEventProducts(route.params.id);
const { data: popEvt, isFetching } = useGetPopupEventById(route.params.id);

const isPast = computed(() => {
  return popEvt.value ? new Date(popEvt.value.end_date) < new Date() : true;
});

const filteredProducts = computed(() => {
  if (!allProducts.value) return [];

  return allProducts.value.filter((product) => {
    const search = searchValue.value.trim().toLowerCase();
    const matchesSearch = !search || product.product_name.toLowerCase().includes(search);

    const minPrice = filters.value.min_price ? Number(filters.value.min_price) : null;
    const maxPrice = filters.value.max_price ? Number(filters.value.max_price) : null;
    const price = product.price ?? 0;

    const matchesPrice = (!minPrice || price >= minPrice) && (!maxPrice || price <= maxPrice);

    const matchesVariant =
      filters.value.has_variant === ""
        ? true
        : filters.value.has_variant
          ? product.has_variant === true
          : product.has_variant === false;

    return matchesSearch && matchesPrice && matchesVariant;
  });
});

const onFilterProducts = (data) => {
  filters.value = {
    ...data,
    max_price: data.max_price ? Number(data.max_price).toString() : "",
    min_price: data.min_price ? Number(data.min_price).toString() : "",
  };
  showFilterModal.value = false;
  filteredParams.value = Object.entries(nonEmptyFilters.value)
    .map(([key, value]) => {
      if (key === "max_price" || key === "min_price") {
        return key + ":" + Number(value).toString();
      }
      return key + ":" + value;
    })
    .join(", ");
};

const onClearFilters = () => {
  filters.value = { max_price: "", min_price: "", has_variant: "" };
  filteredParams.value = "";
};

const handleRefresh = () => {
  refetch();
};
</script>

<template>
  <div>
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
        <h3 class="text-base flex-1 font-semibold">All Products ({{ filteredProducts.length }})</h3>
        <AppButton
          v-if="!isPast"
          small
          label="Add Product"
          icon="lets-icons:add-square-duotone"
          icon-class="!h-6 !w-6"
          @click="
            () => router.push(`/dashboard/sales/events/${route.params.id}/inventory/add-product`)
          "
        />
      </div>

      <EmptyData
        v-if="!isPending && !allProducts?.length && !filteredParams"
        variant="product"
        title="No product"
        subtitle="You have no product yet"
        :show-action="false"
      />

      <template v-else>
        <section class="mb-4">
          <div class="flex gap-2 items-end">
            <SearchBar v-model="searchValue" placeholder="Search by name..." />
            <AppButton
              icon="solar:filter-bold-duotone"
              :variant="filteredParams ? 'tonal' : 'outlined'"
              class="flex-shrink-0"
              @click="showFilterModal = true"
            />
          </div>
          <div v-if="filteredParams" class="flex justify-between items-center gap-4 mt-3">
            <p class="text-sm text-brand-300">
              Filtered by: <span class="text-brand-400 font-medium">{{ filteredParams }}</span>
            </p>
            <AppButton
              smaller
              label="Clear all"
              class="flex-shrink-0"
              variant="outlined"
              @click="onClearFilters"
            />
          </div>
        </section>

        <LoadingIcon v-if="isPending && !filteredProducts.length" />

        <div v-else class="space-y-3 mt-4">
          <EventInventoryCard
            v-for="product in filteredProducts"
            :key="product.id"
            :item="product"
            :is-past="isPast"
            @open:dropdown="selectedProduct = product"
            @refresh="handleRefresh"
          />
        </div>

        <div v-if="allProducts?.next" class="flex justify-center mt-4">
          <AppButton
            variant="tonal"
            label="Load More"
            small
            :disabled="!allProducts?.next"
            class="w-2/3 sm:w-1/2 md:w-1/3"
            :loading="isPending || isFetching"
            @click="handleLoadMore"
          />
        </div>
        <div
          v-if="filteredParams && !filteredProducts?.length"
          class="flex flex-col justify-center items-center gap-1 py-4"
        >
          <Icon icon="solar:sad-circle-bold-duotone" class="text-brand-300 h-14 w-14" />
          <p class="text-sm text-brand-400">No product matches the filters</p>
        </div>
      </template>
    </section>

    <FilterProductModal
      v-model="showFilterModal"
      :loading="isPending || isFetching"
      :reset="!filteredParams"
      :is-popup="true"
      @submit="onFilterProducts"
    />
  </div>
</template>
