<script setup>
import { computed, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { toast } from "vue3-toastify";
import SearchBar from "~/components/common/search-bar.vue";
import EmptyData from "~/components/dashboard/empty-data.vue";
import SummaryCard from "~/components/dashboard/sales/summary-card.vue";
import ProductCard from "~/components/dashboard/inventory/product-card.vue";
import DeleteProductModal from "~/components/dashboard/inventory/delete-product-modal.vue";
import { useSalesStore } from "~/stores/sales";
import {
  useDeleteProduct,
  useGetProducts,
  useGetProductSummary,
  useGetTopSellingProducts,
} from "~/composables/api/sales/inventory";
import AppButton from "~/components/common/app-button.vue";
import FilterProductModal from "~/components/dashboard/inventory/filter-product-modal.vue";
import LoadingIcon from "~/components/common/loading-icon.vue";
import { Icon } from "@iconify/vue";
import { useDebouncedRef } from "~/composables/useDebouncedRef";

const router = useRouter();
const salesStore = useSalesStore();

const searchValue = ref("");
const selectedProduct = ref(null);
const showDelete = ref(false);
const showFilterModal = ref(false);
const filteredParams = ref("");
const filters = ref({ max_price: "", min_price: "", has_discount: "", has_variant: "" });
const page = ref(0);
const allPaginatedProducts = ref([]);

const nonEmptyFilters = computed(() =>
  Object.fromEntries(Object.entries(filters.value).filter(([, value]) => value !== "")),
);

const debouncedSearch = useDebouncedRef(searchValue, 750, () => {
  page.value = 0;
  allPaginatedProducts.value = [];
});

const combinedFilters = computed(() => ({
  ...nonEmptyFilters.value,
  ...(debouncedSearch.value ? { search: debouncedSearch.value } : {}),
  limit: 20,
  offset: page.value * 20,
}));

const { data: allProducts, isPending, isFetching, refetch } = useGetProducts(combinedFilters);
const { data: productsSummary, isPending: loadingSummary } = useGetProductSummary();
const { data: topSelling } = useGetTopSellingProducts();

const topSellerIds = computed(() => topSelling.value?.top_selling_products?.map(({ id }) => id));

const { mutate: deleteProduct, isPending: isDeleting } = useDeleteProduct();

const summaryStats = computed(() => {
  return [
    {
      label: "Total Inventory",
      value: productsSummary.value?.total_inventory || 0,
      icon: "solar:shop-bold-duotone",
      color: "text-pink-600",
    },
    {
      label: "Stale Products",
      value: productsSummary.value?.stale_products || 0,
      icon: "solar:wallet-money-bold-duotone",
      color: "text-cyan-500",
    },
    {
      label: "New Product",
      value: productsSummary.value?.new_products || 0,
      icon: "solar:shop-bold-duotone",
      color: "text-purple-600",
    },
    {
      label: "Low Stock",
      value: productsSummary.value?.low_stock || 0,
      icon: "solar:graph-down-bold-duotone",
      color: "text-yellow-600",
    },
  ];
});

// Append new products to list when data changes
watch(
  () => allProducts.value?.results,
  (newProducts) => {
    if (newProducts && newProducts.length) {
      if (page.value === 0) {
        // Reset the list for first page or when filters/search change
        allPaginatedProducts.value = [...newProducts];
      } else {
        // Append new products for pagination, but check for duplicates
        const existingIds = new Set(allPaginatedProducts.value.map((p) => p.id));
        const uniqueNewProducts = newProducts.filter((p) => !existingIds.has(p.id));
        allPaginatedProducts.value = [...allPaginatedProducts.value, ...uniqueNewProducts];
      }
    } else if (page.value === 0) {
      // Only reset if it's the first page
      allPaginatedProducts.value = [];
    }
  },
  { immediate: true },
);

const formattedProductsList = computed(() => {
  const latestProduct = allPaginatedProducts.value.find(
    (prod) =>
      prod.id === salesStore.latestProduct.id &&
      salesStore.latestProduct.timestamp > Date.now() - 60 * 1000,
  );
  return latestProduct
    ? [latestProduct, ...allPaginatedProducts.value.filter((x) => x.id !== latestProduct.id)]
    : allPaginatedProducts.value;
});

const handleDeleteProduct = () => {
  deleteProduct(selectedProduct.value.id, {
    onSuccess: () => {
      toast.success("Product deleted successfully");
      allPaginatedProducts.value = [];
      page.value = 0;
      refetch();
      showDelete.value = false;
    },
  });
};

const handleLoadMore = () => {
  if (allProducts.value?.next) {
    page.value += 1;
  } else {
    toast.info("Last Page");
  }
};

const onFilterProducts = (data) => {
  // Reset pagination and products list when applying filters
  page.value = 0;
  allPaginatedProducts.value = [];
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
  page.value = 0;
  allPaginatedProducts.value = [];
  filters.value = { max_price: "", min_price: "", has_discount: "", has_variant: "" };
  filteredParams.value = "";
};
</script>

<template>
  <div>
    <EmptyData
      v-if="!isPending && !allProducts?.results?.length && !filteredParams && !searchValue"
      variant="product"
      title="No product"
      subtitle="You have no product yet"
      :show-action="false"
    />

    <div v-else>
      <SummaryCard :items="summaryStats" :loading="loadingSummary" />

      <section id="productsList" class="mt-6 pb-10">
        <h3 class="text-base font-semibold mb-2">All Products ({{ allProducts?.count || 0 }})</h3>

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

        <LoadingIcon v-if="isPending && !formattedProductsList.length && page === 0" />

        <div v-else-if="formattedProductsList.length" class="space-y-4 mt-4">
          <ProductCard
            v-for="(product, index) in formattedProductsList"
            :key="index"
            :product="product"
            :is-top-seller="topSellerIds?.includes(product.id)"
            @open:dropdown="selectedProduct = product"
            @view="() => router.push(`/dashboard/sales/inventory/${product.id}`)"
            @edit="() => router.push(`/dashboard/sales/inventory/edit?id=${product.id}`)"
            @duplicate="
              () =>
                router.push(`/dashboard/sales/inventory/create?action=duplicate&id=${product.id}`)
            "
            @delete="showDelete = true"
          />

          <div
            v-if="allProducts?.next || ((isPending || isFetching) && page > 0)"
            class="flex justify-center mt-4"
          >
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
        </div>
        <div
          v-if="(filteredParams || searchValue) && !allProducts?.results?.length && !isPending"
          class="flex flex-col justify-center items-center gap-1 py-4"
        >
          <Icon icon="solar:sad-circle-bold-duotone" class="text-brand-300 h-14 w-14" />
          <p class="text-sm text-brand-400">
            No product matches the {{ searchValue ? "search" : "filters" }}
          </p>
        </div>
        <p
          v-if="!allProducts?.next && !filteredParams && !searchValue && !isPending"
          class="text-center text-xs text-brand-300 mt-3"
        >
          End of the List
        </p>
      </section>
    </div>

    <DeleteProductModal
      v-model="showDelete"
      :product="selectedProduct"
      :loading="isDeleting"
      @delete="handleDeleteProduct"
    />
    <FilterProductModal
      v-model="showFilterModal"
      :loading="isPending || isFetching"
      :reset="!filteredParams"
      @submit="onFilterProducts"
    />
  </div>
</template>
