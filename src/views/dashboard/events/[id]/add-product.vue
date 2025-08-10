<script setup>
import { computed, ref, watch } from "vue";
import StepperWizard from "~/components/common/stepper-wizard.vue";
import ProductSelectionForm from "~/components/dashboard/events/form-parts/product-selection-form.vue";
import EventProductVariantSelectionForm from "~/components/dashboard/events/form-parts/event-product-variant-selection-form.vue";
import { useAddPopupEventProducts, useGetPopupEventProducts } from "~/composables/api/events";
import { useRoute, useRouter } from "vue-router";
import { getProdSkuQty } from "~/utilities/products";
import { toast } from "vue3-toastify";

const currentStep = ref(0);
const selectedProducts = ref([]);
const route = useRoute();
const router = useRouter();

const { data: evtProds } = useGetPopupEventProducts(route.params.id);

watch(
  () => evtProds.value,
  (newVal) => {
    if (newVal) {
      selectedProducts.value = newVal.map((item) => ({
        id: item.id,
        product_id: item.id,
        product: item.id,
        image: item.images?.[0]?.image || null,
        product_name: item.product_name || "",
        price: item.price || 0,
        price_sold: item.price || 0,
        total_stock: getProdSkuQty(item),
        has_variant: item.sku?.length > 1,
        options1: item.options1 || "",
        options2: item.options2 || "",
        variants: item.variants || "",
        quantity: item.total_stock,
        sku: (item.sku || []).map((sku) => ({
          ...sku,
          event_qty: sku.qty,
          event_price: sku.price,
        })),
        selected_skus: (item.sku || []).map((sku) => (sku.qty ? sku.sku : false)).filter(Boolean),
      }));
    }
  },
  { immediate: true },
);

const originalSelectionIds = computed(() => evtProds.value?.map((p) => p.id) || []);

const handleUpdateVariant = ({ itemId, skuId, field, value }) => {
  const item = selectedProducts.value.find((p) => p.id === itemId);
  if (item?.sku) {
    const sku = item.sku.find((s) => s.id === skuId);
    if (sku) {
      sku[field] = value;
    }
  }
};

const { mutate: addEventProducts, isPending: isAdding } = useAddPopupEventProducts();

const submitEvtProducts = () => {
  // submit only products that were newly selected
  const productsData = selectedProducts.value
    .filter((item) => !originalSelectionIds.value.includes(item.id))
    .map((item) => {
      if (!item.has_variant) {
        return {
          product: item.product_id,
          event_data: [{ sku_id: item.sku[0].id, qty: item.quantity, price: item.price_sold }],
        };
      } else {
        return {
          product: item.product_id,
          event_data: item.sku
            .filter((x) => item.selected_skus.includes(x.sku))
            .map((sku) => ({ sku_id: sku.id, qty: sku.event_qty, price: sku.event_price })),
        };
      }
    });
  // Submit the event products
  addEventProducts(
    { eventId: route.params.id, payload: productsData },
    {
      onSuccess: () => {
        toast.success("Products added to popup successfully!");
        router.push(`/dashboard/sales/events/${route.params.id}/inventory`);
      },
    },
  );
};
</script>

<template>
  <div>
    <StepperWizard v-model="currentStep" :steps="[1, 2]">
      <template #default="{ step, onPrev, onNext }">
        <ProductSelectionForm
          v-if="step === 0"
          v-model="selectedProducts"
          :original-selection-ids="originalSelectionIds"
          :is-update="true"
          @next="onNext"
          @prev="onPrev"
        />

        <EventProductVariantSelectionForm
          v-if="step === 1"
          v-model="selectedProducts"
          :is-update="true"
          :original-selection-ids="originalSelectionIds"
          :loading="isAdding"
          @next="submitEvtProducts"
          @prev="onPrev"
          @update-variant="handleUpdateVariant"
        />
      </template>
    </StepperWizard>
  </div>
</template>
