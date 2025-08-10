<script setup>
import { computed, ref, watch } from "vue";
import { toast } from "vue3-toastify";
import AppButton from "~/components/common/app-button.vue";
import LoadingIcon from "~/components/common/loading-icon.vue";
import SearchBar from "~/components/common/search-bar.vue";
import { useGetProducts } from "~/composables/api/sales/inventory";
import AddProductModal from "../../inventory/add-product-modal.vue";
import { Icon } from "@iconify/vue";
import { useDebouncedRef } from "~/composables/useDebouncedRef";
import { getProdSkuQty } from "~/utilities/products";

const props = defineProps({
  modelValue: { type: Array, default: () => [] },
  originalSelectionIds: { type: Array, default: () => [] },
  isUpdate: { type: Boolean, default: false },
});
const emit = defineEmits(["update:modelValue", "prev", "next"]);

const showAddProduct = ref(false);
const searchProduct = ref("");

const selectedProducts = computed({
  get: () => props.modelValue,
  set: (val) => emit("update:modelValue", val),
});

const allPaginatedProducts = ref([]);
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

const selectedProductIds = computed(() => selectedProducts.value.map((p) => p.product_id));

// Toggle product selection
const toggleSelection = (product) => {
  // already exist
  if (selectedProductIds.value.includes(product.id)) {
    const index = selectedProducts.value.findIndex((x) => x.product_id === product.id);
    selectedProducts.value.splice(index, 1);
  } else {
    // new
    selectedProducts.value.push({
      id: selectedProducts.value.length + "" + Math.floor(Math.random() * 9999) + 1000,
      product_id: product.id,
      product: product.id,
      image: product.images?.[0]?.image || null,
      product_name: product.product_name || "",
      price: product.price || 0,
      price_sold: product.price || 0,
      total_stock: getProdSkuQty(product) || 0,
      has_variant: product.sku?.length > 1 || false,
      options1: product.options1 || "",
      options2: product.options2 || "",
      variants: product.variants || "",
      quantity: getProdSkuQty(product),
      sku: product.sku?.map((sku) => ({ ...sku, event_qty: sku.qty, event_price: sku.price })),
      selected_skus: product.sku?.map((sku) => (sku.qty ? sku.sku : false)).filter(Boolean),
    });
  }
};

const onCreateProduct = (product) => {
  toggleSelection(product);
  searchProduct.value = "";
  page.value = 0;
  refetchProducts();
};
</script>

<template>
  <div>
    <LoadingIcon v-if="isPending && !searchProduct" />

    <section v-else class="mt-6">
      <h3 class="text-base font-semibold mb-2">All Products ({{ allProducts?.count || 0 }})</h3>
      <div class="flex gap-2 items-center mb-3">
        <SearchBar v-model="searchProduct" placeholder="Search by name..." />
        <AppButton
          icon="lets-icons:add-square-duotone"
          small
          class="flex-shrink-0"
          @click="showAddProduct = true"
        />
      </div>
      <div class="grid grid-cols-3 gap-2 pb-14">
        <div
          v-for="product in allPaginatedProducts"
          :key="product.id"
          class="flex items-center justify-center h-28 bg-brand-50 rounded-lg relative border"
          :class="[
            selectedProductIds.includes(product.id)
              ? 'border-brand-500  text-brand-500'
              : !getProdSkuQty(product)
                ? 'border-error'
                : 'border-brand-200 text-brand-400',
            {
              'opacity-50': !getProdSkuQty(product) || originalSelectionIds.includes(product.id),
              'cursor-pointer':
                getProdSkuQty(product) && !originalSelectionIds.includes(product.id),
            },
          ]"
          @click="
            getProdSkuQty(product) &&
            !originalSelectionIds.includes(product.id) &&
            toggleSelection(product)
          "
        >
          <div
            v-if="getProdSkuQty(product) === 0 || originalSelectionIds.includes(product.id)"
            class="text-xs px-1.5 py-0.5 text-white rounded-sm w-auto flex justify-center items-center absolute top-1.5"
            :class="originalSelectionIds.includes(product.id) ? 'bg-brand-300' : 'bg-red-500'"
          >
            <small>
              {{ originalSelectionIds.includes(product.id) ? "Pre-Selected" : "Out of stock" }}
            </small>
          </div>
          <img
            v-if="product?.images?.[0]?.image"
            :src="product?.images?.[0]?.image"
            class="h-full w-full rounded-lg object-cover"
          />
          <div v-else class="h-full w-full rounded-lg flex items-center justify-center">
            <Icon icon="uim:box" class="h-14 w-14" />
          </div>
          <p
            class="absolute bottom-1 left-1 right-1 text-center text-xs font-semibold rounded p-0.5 border line-clamp-1"
            :class="
              originalSelectionIds.includes(product.id)
                ? 'bg-brand-300 text-white'
                : selectedProductIds.includes(product.id)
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

      <div class="py-6" />

      <div class="bg-brand-100 border-t border-brand-200 fixed bottom-0 w-full p-2 -left-0 mt-4">
        <div class="flex justify-between text-sm py-2">
          <span class="text-brand-300">
            {{ isUpdate ? "Newly Selected Items:" : "Selected Items:" }}
          </span>
          <span class="font-medium">
            {{
              isUpdate
                ? selectedProductIds.filter((x) => !originalSelectionIds.includes(x)).length
                : selectedProducts.length
            }}
          </span>
        </div>
        <hr class="mb-3" />
        <div class="flex gap-2">
          <AppButton
            v-if="!isUpdate"
            label="Back"
            icon="bi:arrow-left"
            class="w-1/3"
            variant="outlined"
            @click="emit('prev')"
          />

          <AppButton
            label="Next: Select Quantity"
            icon="bi:arrow-right"
            class="w-2/3 flex-row-reverse"
            :class="isUpdate ? 'w-full' : 'w-2/3'"
            :disabled="
              !selectedProducts.length ||
              selectedProductIds.every((id) => originalSelectionIds.includes(id))
            "
            @click="emit('next')"
          />
        </div>
      </div>
    </section>

    <!--  -->
    <AddProductModal v-model="showAddProduct" @submit="onCreateProduct" />
  </div>
</template>
