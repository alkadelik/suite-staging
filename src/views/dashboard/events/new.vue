<script setup>
import { ref } from "vue";
import StepperWizard from "~/components/common/stepper-wizard.vue";
import EventCreatedSuccess from "~/components/dashboard/events/event-created-success.vue";
import EventDetailsForm from "~/components/dashboard/events/form-parts/event-details-form.vue";
import ProductSelectionForm from "~/components/dashboard/events/form-parts/product-selection-form.vue";
import EventSummaryForm from "~/components/dashboard/events/form-parts/event-summary-form.vue";
import EventProductVariantSelectionForm from "~/components/dashboard/events/form-parts/event-product-variant-selection-form.vue";
import { useAddPopupEventProducts, useCreatePopupEvent } from "~/composables/api/events";

const currentStep = ref(0);
const selectedProducts = ref([]);
const showSuccess = ref(false);
const activeEvent = ref();

const form = ref({
  event_name: "",
  start_date: "",
  end_date: "",
  participant_fee: null,
});

const handleUpdateVariant = ({ itemId, skuId, field, value }) => {
  const item = selectedProducts.value.find((p) => p.id === itemId);
  if (item?.sku) {
    const sku = item.sku.find((s) => s.id === skuId);
    if (sku) {
      sku[field] = value;
    }
  }
};

const { mutate: createPopup, isPending } = useCreatePopupEvent();
const { mutate: addEventProducts, isPending: isAdding } = useAddPopupEventProducts();

const submitEvent = () => {
  createPopup(form.value, {
    onSuccess: (res) => {
      activeEvent.value = res;
      currentStep.value = 1;
    },
  });
};

const submitEvtProducts = () => {
  const productsData = selectedProducts.value.map((item) => {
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
  //
  addEventProducts(
    { eventId: activeEvent.value.id, payload: productsData },
    { onSuccess: () => (showSuccess.value = true) },
  );
};
</script>

<template>
  <div>
    <EventCreatedSuccess v-if="showSuccess" :event="activeEvent" />

    <StepperWizard v-else v-model="currentStep" :steps="[1, 2, 3, 4]">
      <template #default="{ step, onPrev, onNext }">
        <EventDetailsForm
          v-if="step === 0"
          v-model="form"
          :loading="isPending"
          @create="submitEvent"
        />

        <ProductSelectionForm
          v-if="step === 1"
          v-model="selectedProducts"
          @next="onNext"
          @prev="onPrev"
        />

        <EventProductVariantSelectionForm
          v-if="step === 2"
          v-model="selectedProducts"
          @next="onNext"
          @prev="onPrev"
          @update-variant="handleUpdateVariant"
        />

        <EventSummaryForm
          v-if="step === 3"
          :event="form"
          :selected-products="selectedProducts"
          :loading="isAdding || isPending"
          @submit="submitEvtProducts"
          @prev="onPrev"
        />
      </template>
    </StepperWizard>
  </div>
</template>
