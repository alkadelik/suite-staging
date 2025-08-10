<script setup>
import { ref, watch } from "vue";
import { toast } from "vue3-toastify";
import AppButton from "~/components/common/app-button.vue";
import Modal from "~/components/common/modal.vue";
import SelectInput from "~/components/common/select-input.vue";
import { useUpdateStoreDetails } from "~/composables/api/business";
import { COUNTRIES, CURRENCIES } from "~/constants/business";
import { useAuthStore } from "~/stores/auth";

const props = defineProps({ modelValue: Boolean, store: Object });
const emit = defineEmits(["update:modelValue", "refresh"]);

const form = ref({
  country: COUNTRIES[0],
  currency: CURRENCIES[0],
});

watch(
  () => props.store,
  (newVal) => {
    if (!newVal) return;
    form.value.country = COUNTRIES.find((x) => x.value === newVal.country) || COUNTRIES[0];
    form.value.currency = CURRENCIES.find((x) => x.value === newVal.currency) || CURRENCIES[0];
    if (Array.isArray(newVal.shipping_prices) && newVal.shipping_prices.length) {
      form.value.shipping_prices = JSON.parse(JSON.stringify(newVal.shipping_prices));
    }
  },
  { deep: true, immediate: true },
);

const { mutate: updateStoreDetails, isPending } = useUpdateStoreDetails();
const { updateUserStore, user } = useAuthStore();

// Function to submit form
const onSubmit = () => {
  const payload = {
    ...form.value,
    country: form.value.country.value,
    currency: form.value.currency.value,
    slug: user?.store?.slug,
    store_name: user?.store?.store_name,
    store_industry: user?.store?.industry ? user?.store?.industry : "7",
  };
  updateStoreDetails(
    { id: user?.store?.id, payload, noImage: true },
    {
      onSuccess: (data) => {
        updateUserStore(data);
        toast.success("Store details updated!");
        emit("update:modelValue", false);
        emit("refresh");
      },
    },
  );
};
</script>

<template>
  <Modal
    :open="modelValue"
    title="Add Operation Detail"
    size="md"
    @update:open="emit('update:modelValue', $event)"
  >
    <form class="flex flex-col gap-4" @submit.prevent="onSubmit">
      <SelectInput v-model="form.country" label="Select Country" :options="COUNTRIES" required />

      <SelectInput v-model="form.currency" label="Select Currency" :options="CURRENCIES" required />

      <AppButton type="submit" label="Save" :loading="isPending" class="w-full" />
    </form>
  </Modal>
</template>
