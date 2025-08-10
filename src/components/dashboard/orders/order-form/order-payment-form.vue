<script setup>
import { onMounted, ref, watch } from "vue";
import AlertBox from "~/components/common/alert-box.vue";
import AppButton from "~/components/common/app-button.vue";
import RadioGroup from "~/components/common/radio-group.vue";
import SelectInput from "~/components/common/select-input.vue";
import TextInput from "~/components/common/text-input.vue";
import { formatNaira } from "~/utilities/formatNaira";
import { ORDER_PAYMENT_METHODS, ORDER_PAYMENT_STATUS } from "~/constants/orders";
import { useOnboardingStore } from "~/stores/onboarding";
import { loadPaystackScript } from "~/utilities/orders";

const onboardingStore = useOnboardingStore();

const props = defineProps({
  modelValue: Object,
  loading: Boolean,
  totalAmount: Number,
  customer: Object,
  totalProductAmount: Number,
  totalItemsQuantity: Number,
});
const emit = defineEmits(["update:modelValue", "submit", "prev"]);

const form = ref({ ...props.modelValue });
watch(form, (newVal) => emit("update:modelValue", newVal), { deep: true });

watch(
  () => form.value.shipping_mode,
  (val) => {
    if (!val) {
      form.value.shipping_price = null;
      form.value.shipping_company = null;
    }
  },
);

const handleSubmit = () => {
  emit("submit");
  onboardingStore.toggleCreateFirstOrder(false);
};

onMounted(() => {
  if (form.value.shipping_provider === "shipbubble") {
    loadPaystackScript()
      .then(() => {
        console.log("Paystack script loaded successfully");
      })
      .catch((error) => {
        console.error("Error loading Paystack script:", error);
      });
  }
});
</script>

<template>
  <form @submit.prevent="handleSubmit">
    <AlertBox label="Final Step" text="Wrap it up with your payment information for this order." />

    <div class="bg-brand-50 border border-brand-200 rounded-lg p-2.5 px-3 mt-4 space-y-3">
      <h4 class="text-sm font-semibold border-b border-brand-200 pb-2">Payment</h4>
      <div class="border-b border-brand-200 pb-2 text-xs space-y-2">
        <div class="flex justify-between gap-4">
          <p class="text-brand-400">Total items count</p>
          <p>{{ totalItemsQuantity }}</p>
        </div>
        <div class="flex justify-between gap-4">
          <p class="text-brand-400">Total products amount</p>
          <p>{{ formatNaira(totalProductAmount, true) }}</p>
        </div>
        <div v-if="form.shipping_owner" class="flex justify-between gap-4">
          <p class="text-brand-400">Delivery fee</p>
          <p>{{ formatNaira(Number(form.shipping_price), true) }}</p>
        </div>
        <div class="flex justify-between gap-4 font-semibold">
          <p class="text-brand-400">Total Amount (+ Delivery)</p>
          <p>{{ formatNaira(totalAmount, true) }}</p>
        </div>
      </div>
      <RadioGroup
        v-model="form.payment_status"
        label="Payment Status"
        dense
        :options="ORDER_PAYMENT_STATUS"
      />
      <div v-if="!!form.payment_status" class="grid grid-cols-2 gap-1">
        <SelectInput
          v-model="form.payment_mode"
          dense
          label="Payment Mode"
          :options="ORDER_PAYMENT_METHODS"
          required
          menu-direction="up"
        />
        <TextInput
          v-model.number="form.paid_amount"
          type="number"
          dense
          label="Amount Paid"
          required
          :disabled="form.payment_status === 1"
        />
      </div>
    </div>

    <AlertBox
      v-if="form.shipping_provider === 'shipbubble'"
      label="Heads Up!"
      text="The delivery for this order will be handled by ShipBubble, not Leyyow. Once you proceed, a secure payment window will open for you to pay the delivery fee."
      text-class="text-xs text-brand-600 leading-5"
      class="mt-4"
    />

    <div class="py-8" />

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
          type="submit"
          label="Create Order"
          icon="bi:arrow-right"
          :loading="loading"
          class="w-2/3 flex-row-reverse"
        />
      </div>
    </div>
  </form>
</template>
