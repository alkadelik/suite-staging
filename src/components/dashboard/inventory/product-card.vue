<script setup>
import { Icon } from "@iconify/vue";
import { computed } from "vue";
import { useRouter } from "vue-router";
import Chip from "~/components/common/chip.vue";
import Dropdown from "~/components/common/dropdown.vue";
import Switch from "~/components/common/switch.vue";
import { useSalesStore } from "~/stores/sales";
import { formatNaira } from "~/utilities/formatNaira";
import { getProdSkuQty } from "~/utilities/products";

const props = defineProps({
  product: { type: Object, default: () => ({}) },
  showActions: { type: Boolean, default: true },
  isTopSeller: Boolean,
});

const emit = defineEmits(["view", "delete", "edit", "duplicate", "open:dropdown", "share"]);

// Menu options for dropdown actions
const menuItems = computed(() => [
  { label: "View product", action: () => emit("view") },
  { label: "Edit product", action: () => emit("edit") },
  { label: "Duplicate product", action: () => emit("duplicate") },
  { label: "Delete product", class: "text-error", action: () => emit("delete") },
]);

const enabled = computed(() => !!getProdSkuQty(props.product));

const salesStore = useSalesStore();
const router = useRouter();

// latest and not more than 1 min
const isLatest = computed(() => {
  return (
    salesStore.latestProduct.id == props.product?.id &&
    salesStore.latestProduct.timestamp > Date.now() - 60 * 1000
  );
});

// Navigate to edit page
const navigateToProduct = () => {
  router.push(`/dashboard/sales/inventory/${props.product.id}`);
};

const lowestSkuPrice = computed(() => {
  return formatNaira(Math.min(...props.product.sku.map((s) => s.price)));
});
const highestSkuPrice = computed(() => {
  return formatNaira(Math.max(...props.product.sku.map((s) => s.price)));
});
</script>

<template>
  <div
    class="w-full bg-brand-50 border border-brand-200 p-3 rounded-xl cursor-pointer text-left"
    :class="{ relative: isTopSeller || isLatest }"
    @click="navigateToProduct"
  >
    <div class="flex gap-2.5">
      <!-- Product Image -->
      <img
        v-if="product?.images?.[0]?.image"
        :src="product.images[0].image"
        class="h-12 w-12 rounded-lg object-cover"
      />
      <span v-else class="h-12 w-12 rounded-lg bg-brand-200 flex items-center justify-center">
        <Icon icon="uim:box" class="text-brand-500 h-8 w-8" />
      </span>

      <!-- Product Info -->
      <div class="text-sm flex-1 truncate mr-6">
        <h4 class="text-sm truncate mb-1 capitalize">{{ product?.product_name || "Uknown" }}</h4>
        <p v-if="product?.sku.length > 1" class="font-medium">
          {{
            lowestSkuPrice === highestSkuPrice
              ? lowestSkuPrice
              : `${lowestSkuPrice} - ${highestSkuPrice}`
          }}
        </p>
        <p v-else class="font-medium">{{ formatNaira(product?.price) }}</p>
      </div>

      <!-- Actions Dropdown -->
      <div class="flex flex-col items-end">
        <Dropdown v-if="showActions" :items="menuItems" @toggle="emit('open:dropdown')" />
        <p v-if="product?.sku.length > 1" class="text-sm">{{ product?.sku?.length }} variants</p>
      </div>
    </div>

    <hr class="border-brand-200 my-2" />

    <!-- Stock Info & Availability Toggle -->
    <div class="flex items-center justify-between gap-1">
      <span
        class="border border-brand-200 rounded-full flex items-center gap-2 text-brand-300 text-sm py-1 pl-3"
        :class="getProdSkuQty(product) < 5 ? 'pr-1' : 'pr-3'"
      >
        {{ getProdSkuQty(product) }} in stock
        <Chip
          v-if="getProdSkuQty(product) < 5"
          :label="!getProdSkuQty(product) ? 'Out' : 'Low ☹️'"
          dense
          :variant="!getProdSkuQty(product) ? 'error' : 'warning'"
        />
      </span>

      <Switch
        :model-value="enabled"
        dense
        :label="!getProdSkuQty(product) ? 'Unavailable' : 'Available'"
        disabled
      />
    </div>

    <span
      v-if="isLatest"
      class="text-[10px] bg-brand-500 absolute top-0.5 left-0 py-0.5 px-1 text-white rounded-lg animate-bounce"
    >
      New
    </span>
    <span
      v-else-if="isTopSeller"
      class="text-[10px] absolute top-0.5 left-0.5 py-0.5 px-1 text-white rounded-lg bg-amber-500 flex gap-0.5 items-center"
    >
      <Icon icon="solar:medal-ribbon-star-bold-duotone" class="h-3 w-3" />
      Best Seller
    </span>
  </div>
</template>
