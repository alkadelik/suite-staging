<script setup>
import Modal from "~/components/common/modal.vue";
import AppButton from "../common/app-button.vue";
import { ref } from "vue";
import RadioOptions from "../common/radio-options.vue";
import AlertBox from "../common/alert-box.vue";
import Chip from "../common/chip.vue";

const props = defineProps({
  modelValue: Boolean,
  loading: Boolean,
  isShippingProfileActive: Boolean,
});
const emit = defineEmits(["update:modelValue", "submit"]);
const selection = ref(props.isShippingProfileActive ? "ship-bubble" : null);

const handleSubmit = () => {
  emit("submit");
  emit("update:modelValue", false);
};
</script>

<template>
  <Modal :open="modelValue" size="md" @update:open="emit('update:modelValue', $event)">
    <h3 class="text-2xl font-semibold text-brand-600 mb-1 mt-3">Configure Delivery</h3>
    <p class="text-brand-600 text-sm mb-4">Please select your preferred delivery provider.</p>
    <form class="flex flex-col gap-3 mb-5" @submit.prevent="handleSubmit">
      <RadioOptions
        v-model="selection"
        name="delivery"
        :options="[{ value: 'ship-bubble' }, { value: 'leyyow', disabled: true }]"
      >
        <template #ship-bubble-label>
          <p class="font-semibold text-brand-500">ShipBubble</p>
        </template>

        <template #ship-bubble-description>
          <div class="flex items-center gap-1">
            <p class="text-[9px]">powered by</p>
            <img
              src="../../assets/images/shipbubble-logo.png"
              alt="ship bubble logo"
              class="h-2.5"
            />
          </div>
        </template>

        <template #leyyow-label>
          <Chip label="Coming soon" variant="warning" class="text-[7px] h-4" />
        </template>

        <template #leyyow-description
          ><p class="text-brand-500 font-semibold">Leyyow logistics</p></template
        >
      </RadioOptions>
      <AlertBox
        v-if="selection === 'ship-bubble'"
        label="Heads Up!"
        text="For now, Leyyow doesn’t handle deliveries directly. You’ll be redirected to ShipBubble to set up your shipping account and select couriers that work for your store."
        text-class="text-xs text-brand-600 leading-5"
      />
      <div class="flex gap-3 mt-3">
        <AppButton label="Continue" type="submit" class="flex-1" :disabled="!selection" />
      </div>
    </form>
  </Modal>
</template>
