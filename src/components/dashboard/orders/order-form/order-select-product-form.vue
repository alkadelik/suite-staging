<script setup>
import { Icon } from "@iconify/vue";
import { computed, ref, watch } from "vue";
import { toast } from "vue3-toastify";
import AlertBox from "~/components/common/alert-box.vue";
import AppButton from "~/components/common/app-button.vue";
import LoadingIcon from "~/components/common/loading-icon.vue";
import SearchBar from "~/components/common/search-bar.vue";
import { useGetProducts } from "~/composables/api/sales/inventory";
import AddProductModal from "../../inventory/add-product-modal.vue";
import { useDebouncedRef } from "~/composables/useDebouncedRef";
import { useOnboardingStore } from "~/stores/onboarding";
import OrderSelectProductOnboarding from "./order-select-product-onboarding.vue";
import { useSalesStore } from "~/stores/sales";
import AppIcon from "~/components/common/app-icon.vue";

const salesStore = useSalesStore();
const view = ref("grid");

const setListView = () => {
  view.value = "list";
};

const setGridView = () => {
  view.value = "grid";
};

const props = defineProps({
  selectedItems: { type: Array, default: () => [] },
});
const emit = defineEmits(["select", "next"]);

const showAddProduct = ref(false);
const searchProduct = ref("");
const page = ref(0);

const debouncedSearch = useDebouncedRef(searchProduct, 750, () => {
  page.value = 0;
});

const combinedFilters = computed(() => ({
  limit: 50,
  offset: page.value * 50,
  ...(debouncedSearch.value ? { search: debouncedSearch.value } : {}),
}));
const { data: allProducts, isPending, refetch: refetchProducts } = useGetProducts(combinedFilters);

const allPaginatedProducts = ref([]);

// Append new products to list when data changes
watch(
  () => allProducts.value?.results,
  (newProducts) => {
    if (newProducts && newProducts.length) {
      if (page.value === 0) {
        allPaginatedProducts.value = [...newProducts];
      } else {
        allPaginatedProducts.value = [...allPaginatedProducts.value, ...newProducts];
      }
    }
  },
  { immediate: true },
);

const handleLoadMore = () => {
  if (allProducts.value?.next) {
    page.value += 1;
  } else {
    toast.info("Last Page");
  }
};

const selectedOrderItems = ref([...props.selectedItems]);
const selectedProductIds = computed(() => selectedOrderItems.value.map((p) => p.product_id));

watch(
  () => props.selectedItems,
  (newItems) => {
    selectedOrderItems.value = [...newItems];
  },
);

// Toggle product selection
const toggleSelection = (product) => {
  if (!getProdSkuQty(product)) return;
  // already exist
  if (selectedProductIds.value.includes(product.id)) {
    const index = selectedOrderItems.value.findIndex((x) => x.product_id === product.id);
    selectedOrderItems.value.splice(index, 1);
  } else {
    // new
    selectedOrderItems.value.push({
      id: selectedOrderItems.value.length + "" + Math.floor(Math.random() * 9999) + 1000,
      product_id: product.id,
      product: product.id,
      image: product.images?.[0]?.image || null,
      product_name: product.product_name || "",
      price: product.price || 0,
      original_price_sold: product.sku.length > 1 ? 0 : product.price,
      price_sold: product.price || 0,
      total_stock: getProdSkuQty(product) || 0,
      has_variant: product.has_variant || false,
      options1: product.options1 || "",
      options2: product.options2 || "",
      variants: product.variants || "",
      quantity: 1,
      sku: product.sku || "",
      variants_options: {},
      note: "",
    });
  }
  emit("select", selectedOrderItems.value);
};

const onboardingStore = useOnboardingStore();
const productCreated = computed(() => allPaginatedProducts.value.length === 1);

const onCreateProduct = (product) => {
  toggleSelection(product);
  onboardingStore.openModal();
  searchProduct.value = "";
  page.value = 0;
  refetchProducts();
};

const getProdSkuQty = (prod) => {
  if (!prod.sku || !prod.sku.length) return prod.total_stock || 0;
  return prod.sku.reduce((acc, curr) => acc + (curr.qty || 0), 0);
};
</script>

<template>
  <div>
    <AlertBox label="Select Products" text="Select one or more products for this order." />

    <LoadingIcon v-if="isPending && !searchProduct" />

    <section v-else class="mt-6 relative">
      <!-- onboarding modal  -->
      <OrderSelectProductOnboarding
        :trigger="onboardingStore.createFirstOrder"
        :show-first-modal="onboardingStore.createFirstOrder && !productCreated"
        :show-second-modal="
          onboardingStore.createFirstOrder && productCreated && !salesStore.totalCustomers
        "
        @show-add-product="showAddProduct = true"
      />

      <div class="flex justify-between items-center mb-3">
        <p class="font-semibold">All Products ({{ allPaginatedProducts.length }})</p>
        <AppButton
          icon="mdi:plus"
          small
          label="New product"
          class="flex-shrink-0"
          @click="showAddProduct = true"
        />
      </div>

      <div class="flex gap-2 items-center mb-3">
        <SearchBar v-model="searchProduct" placeholder="Find a product..." />
        <button
          :class="[
            'flex items-center justify-center border border-brand-200 rounded px-2 transition-colors duration-150',
            view === 'list' ? 'text-brand-500 bg-brand-500/20' : 'bg-transparent text-brand-300',
          ]"
          type="button"
          style="height: 40px"
          @click="setListView"
        >
          <AppIcon name="RowVertical" />
        </button>
        <button
          :class="[
            'flex items-center justify-center border border-brand-200 rounded px-2 transition-colors duration-150',
            view === 'grid' ? 'text-brand-500 bg-brand-500/20' : 'bg-transparent text-brand-300',
          ]"
          type="button"
          style="height: 40px"
          @click="setGridView"
        >
          <AppIcon name="Element3" />
        </button>
      </div>
      <div>
        <!-- Grid View -->
        <div v-if="view === 'grid'" class="grid grid-cols-3 gap-2 pb-14">
          <div
            v-for="product in allPaginatedProducts"
            :key="product.id"
            class="flex items-center justify-center h-28 bg-brand-50 rounded-lg relative border cursor-pointer"
            :class="[
              selectedProductIds.includes(product.id)
                ? 'border-brand-500 text-brand-500'
                : !getProdSkuQty(product)
                  ? 'border-error !cursor-not-allowed'
                  : 'border-brand-200 text-brand-400',
              { 'opacity-60': !getProdSkuQty(product) },
            ]"
            @click="toggleSelection(product)"
          >
            <img
              v-if="product?.images?.[0]?.image"
              :src="product.images[0].image"
              class="h-full w-full rounded-lg object-cover"
            />
            <div v-else class="h-full w-full rounded-lg flex items-center justify-center">
              <Icon icon="uim:box" class="h-14 w-14" />
            </div>

            <p
              class="absolute bottom-1 left-1 right-1 text-center text-xs capitalize font-semibold rounded p-0.5 border line-clamp-1"
              :class="
                selectedProductIds.includes(product.id)
                  ? 'bg-brand-500 text-white'
                  : 'bg-white text-brand-400'
              "
            >
              {{ product.product_name }}
            </p>

            <span v-if="getProdSkuQty(product)" class="absolute top-0.5 left-0.5">
              <Icon
                :icon="
                  selectedProductIds.includes(product.id)
                    ? 'stash:square-check-duotone'
                    : 'stash:square-duotone'
                "
                class="h-7 w-7"
              />
            </span>

            <div
              v-if="getProdSkuQty(product) === 0"
              class="text-xs px-1.5 py-0.5 text-white bg-red-500 rounded-sm w-auto flex justify-center items-center absolute top-1.5"
            >
              <small>Out of stock</small>
            </div>
          </div>
        </div>

        <!-- List View -->
        <div v-else class="flex flex-col gap-2 pb-14">
          <div
            v-for="product in allPaginatedProducts"
            :key="product.id"
            class="flex items-center gap-4 p-2 border rounded-lg bg-brand-50 cursor-pointer relative"
            :class="[
              selectedProductIds.includes(product.id)
                ? 'border-brand-500 text-brand-500'
                : !getProdSkuQty(product)
                  ? 'border-error !cursor-not-allowed opacity-60'
                  : 'border-brand-200 text-brand-400',
            ]"
            @click="toggleSelection(product)"
          >
            <!-- Product Image -->
            <div class="h-10 w-10 rounded-md overflow-hidden bg-white flex-shrink-0">
              <img
                v-if="product?.images?.[0]?.image"
                :src="product.images[0].image"
                class="h-full w-full object-cover"
              />
              <div v-else class="h-full w-full flex items-center justify-center">
                <Icon icon="uim:box" class="h-10 w-10 text-gray-400" />
              </div>
            </div>

            <!-- Product Details -->
            <div class="flex-1">
              <p class="font-medium text-sm line-clamp-1 capitalize">{{ product.product_name }}</p>
              <small v-if="getProdSkuQty(product) === 0" class="text-red-500 font-semibold"
                >Out of stock</small
              >
            </div>

            <!-- Selection Checkbox Icon -->
            <div v-if="getProdSkuQty(product)">
              <Icon
                :icon="
                  selectedProductIds.includes(product.id)
                    ? 'stash:square-check-duotone'
                    : 'stash:square-duotone'
                "
                :class="[
                  'h-6 w-6',
                  selectedProductIds.includes(product.id) ? 'text-brand-500' : 'text-brand-300',
                ]"
              />
            </div>
          </div>
        </div>
      </div>

      <div v-if="allProducts?.next" class="flex justify-center mt-4">
        <AppButton
          variant="tonal"
          label="See More"
          small
          :disabled="!allProducts?.next"
          class="w-2/3 sm:w-1/2 md:w-1/3"
          :loading="isPending"
          @click="handleLoadMore"
        />
      </div>

      <div class="bg-brand-100 border-t border-brand-200 fixed bottom-0 w-full p-2 -left-0 mt-4">
        <AppButton
          :label="`Go to Cart (${selectedProductIds.length})`"
          icon="bi:arrow-right"
          class="w-full flex-row-reverse"
          :disabled="!selectedProductIds.length"
          @click="emit('next')"
        />
      </div>
    </section>

    <!--  -->
    <AddProductModal v-model="showAddProduct" @submit="onCreateProduct" />
  </div>
</template>
