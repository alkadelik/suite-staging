<script setup>
import { computed } from "vue";
import AppButton from "../common/app-button.vue";
import dataPng from "~/assets/empty/data.svg";
import customerPng from "~/assets/empty/customer.svg";
import orderPng from "~/assets/empty/order.svg";
import expensePng from "~/assets/empty/expense.svg";
import productPng from "~/assets/empty/product.svg";

const props = defineProps({
  variant: { type: String, default: "data" },
  title: { type: String, default: "No data yet" },
  subtitle: { type: String },
  actionLabel: { type: String, default: "Add Data" },
  actionClass: String,
  class: { type: [String, Array], default: "" },
  showAction: { type: Boolean, default: true },
});

const emit = defineEmits(["action"]);

const image = computed(() => {
  switch (props.variant) {
    case "customer":
      return customerPng;
    case "order":
      return orderPng;
    case "expense":
      return expensePng;
    case "product":
      return productPng;
    default:
      return dataPng;
  }
});
</script>

<template>
  <div
    class="py-3 px-3 flex flex-col justify-center items-center text-center gap-1"
    :class="props.class"
  >
    <img :src="image" alt="empty" />
    <h4 class="font-medium text-base capitalize">{{ title }}</h4>
    <p v-if="subtitle" class="text-sm text-brand-400 mb-1">{{ subtitle }}</p>
    <AppButton
      v-if="variant !== 'data' && showAction"
      :label="actionLabel"
      class="w-2/3"
      :class="actionClass"
      small
      @click="emit('action')"
    />
  </div>
</template>
