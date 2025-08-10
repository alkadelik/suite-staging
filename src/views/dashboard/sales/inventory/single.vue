<script setup>
import { Icon } from "@iconify/vue";
import { computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import AppButton from "~/components/common/app-button.vue";
import Chip from "~/components/common/chip.vue";
import LoadingIcon from "~/components/common/loading-icon.vue";
import SummaryCard from "~/components/dashboard/sales/summary-card.vue";
import {
  useGetProductById,
  useGetSingleProductSummary,
  useGetTopSellingProducts,
} from "~/composables/api/sales/inventory";
import { PRODUCT_DIMENSIONS } from "~/constants/product";
import { formatNaira, formatNairaTruncated } from "~/utilities/formatNaira";
import { getProdSkuQty } from "~/utilities/products";

const route = useRoute();
const router = useRouter();

const { data: singleProduct, isPending, isFetching } = useGetProductById(route.params.id);
const { data: summary, isPending: isPendingSummary } = useGetSingleProductSummary(route.params.id);

const { data: topSelling } = useGetTopSellingProducts();
const topSellerIds = computed(() => topSelling.value?.top_selling_products?.map(({ id }) => id));

// Summary stats for product
const summaryStats = computed(() => [
  {
    label: "In Stock",
    value: getProdSkuQty(singleProduct.value),
    icon: "solar:tag-bold-duotone",
    color: "text-brand-500",
  },
  {
    label: "Variants",
    value: singleProduct.value?.sku?.length || 1,
    icon: "uim:box",
    color: "text-brand-500",
  },
  {
    label: "Amount Sold",
    value: formatNairaTruncated(summary.value?.sold_value),
    icon: "uim:graph-bar",
    color: "text-blue-600",
  },
  {
    label: "Qty Sold",
    value: summary.value?.sold_qty || 0,
    icon: "solar:bag-heart-bold-duotone",
    color: "text-purple-500",
    labelTag: topSellerIds.value.includes(singleProduct.value?.id) ? "Best Seller" : null,
    labelTagClass: "!bg-amber-500 !text-white",
  },
  {
    label: "Returns",
    value: summary.value?.returns_pct || 0,
    icon: "jam:refresh-reverse",
    color: "text-indigo-500",
  },
  {
    label: "Complaints",
    value: summary.value?.complaints_pct || 0,
    icon: "jam:refresh-reverse",
    color: "text-indigo-500",
  },
]);

const getPriceRange = computed(() => {
  if (singleProduct.value?.sku.length > 1) {
    const prices = singleProduct.value.sku.map((combo) => combo.price);
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    if (min === max) return formatNaira(min);
    return `${formatNaira(min)} - ${formatNaira(max)}`;
  } else {
    return formatNaira(singleProduct.value.price);
  }
});

// Product details
const productDetails = computed(() => {
  const dimension = PRODUCT_DIMENSIONS.find(
    (dim) => dim.max_weight === Number(singleProduct.value.unit_weight),
  );
  const { unit_height, unit_length, unit_width } = singleProduct.value;

  return [
    {
      icon: "solar:tag-price-bold-duotone",
      label: "Price",
      value: getPriceRange.value,
    },
    {
      icon: "solar:calendar-bold-duotone",
      label: "Date Added",
      value: singleProduct.value.created
        ? new Date(singleProduct.value.created).toLocaleDateString("en-US", { dateStyle: "medium" })
        : "N/A",
    },
    { icon: "uim:box", label: "Weight", value: dimension?.label || "N/A" },
    {
      icon: "uim:box",
      label: "Dimensions",
      value: `H-${unit_height || dimension.height}cm, L-${unit_length || dimension.depth}cm, W-${unit_width || dimension.width}cm`,
    },
    {
      icon: "solar:file-text-bold-duotone",
      label: "Description",
      value: singleProduct.value.description || "N/A",
    },
  ];
});

const productVariants = computed(() => {
  const variants = [];
  if (singleProduct.value?.has_variant) {
    const variantNames = singleProduct.value?.variants?.split(",").filter(Boolean);
    variantNames.forEach((el, i) => {
      variants.push({
        name: el,
        values: singleProduct.value?.[`options${i + 1}`]?.split(",").filter(Boolean) || [],
      });
    });
  }
  return variants;
});

const getSkuName = (sku) => {
  const names = Object.keys(sku)
    .filter((key) => key.startsWith("option") && sku[key])
    .sort((a, b) => {
      return Number(a.replace("option", "")) - Number(b.replace("option", ""));
    })
    .map((key) => sku[key]);

  return names.join(" / ");
};
</script>

<template>
  <LoadingIcon v-if="isPending || isFetching" />

  <div v-else>
    <!-- Summary Stats -->
    <SummaryCard :items="summaryStats" :loading="isPendingSummary" />

    <!-- Product Info -->
    <div class="flex flex-col items-center justify-center gap-1 mt-6">
      <div v-if="singleProduct?.images.length" class="flex justify-center items-end gap-1.5 mb-2">
        <img
          v-for="(img, i) in singleProduct?.images"
          :key="i"
          :src="img.image"
          alt="Main Product Image"
          class="rounded-lg object-cover"
          :class="i ? 'h-14 w-14' : 'h-20 w-20'"
        />
      </div>
      <span v-else class="h-20 w-20 rounded-lg bg-brand-500/10 flex items-center justify-center">
        <Icon icon="uim:box" class="text-brand-500 h-10 w-10" />
      </span>
      <h3 class="text-base font-semibold text-center capitalize">
        {{ singleProduct.product_name || "Unnamed Product" }}
      </h3>
    </div>

    <!-- Product Details -->
    <section class="mt-4 mb-6 text-sm">
      <div class="flex justify-end mb-4">
        <AppButton
          variant="outlined"
          smaller
          label="Edit"
          icon="mdi:pencil"
          @click="() => router.push(`/dashboard/sales/inventory/edit?id=${singleProduct?.id}`)"
        />
      </div>
      <div
        v-for="(item, v) in productDetails"
        :key="v"
        class="flex justify-between gap-2 py-2.5"
        :class="item.label === 'Description' ? 'items-start' : 'items-center'"
      >
        <div class="inline-flex gap-2 text-brand-400 items-center">
          <Icon :icon="item.icon" class="h-5 w-5 text-brand-300" />
          <p>{{ item.label }}</p>
        </div>
        <span class="font-medium text-right">
          {{ item.value }}
        </span>
      </div>
    </section>

    <!-- Variants Section -->
    <section class="space-y-2.5">
      <h4 class="text-base font-medium">Variants</h4>

      <div v-if="productVariants.length">
        <div
          class="w-full bg-brand-50 border border-brand-200 p-3 rounded-xl cursor-pointer text-left mb-2"
        >
          <div class="flex gap-2.5">
            <div class="text-sm flex-1 truncate">
              <div v-for="(variant, index) in productVariants" :key="index" class="mb-3">
                <h4 class="text-sm text-brand-300 truncate mb-1 capitalize">{{ variant.name }}</h4>
                <div class="flex flex-wrap gap-2">
                  <Chip
                    v-for="item in variant.values"
                    :key="item"
                    :label="item"
                    dense
                    class="capitalize"
                  />
                </div>
              </div>

              <div class="grid grid-cols-8 text-sm bg-brand-100 font-medium mt-4">
                <div class="px-2 py-2 col-span-3">Name</div>
                <div class="px-2 py-2 col-span-2">Quantity</div>
                <div class="px-2 py-2 col-span-3">Price</div>
              </div>
              <div
                v-for="(sku, k) in singleProduct?.sku"
                :key="k"
                class="grid grid-cols-8 border-b border-brand-200 last:border-0 text-sm items-center"
              >
                <div class="px-2 py-2 col-span-3 text-sm capitalize">
                  {{ getSkuName(sku) }}
                </div>
                <div class="px-2 py-2 col-span-2 text-center">
                  {{ sku.qty }}
                </div>
                <div class="px-2 py-2 col-span-3">
                  {{ formatNaira(sku.price) }}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <p v-else class="text-center text-brand-400 text-sm pt-4">No variant available.</p>
    </section>
  </div>
</template>
