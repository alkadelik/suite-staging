<script setup>
import { computed, ref, watch } from "vue";
import { toast } from "vue3-toastify";
import AppButton from "~/components/common/app-button.vue";
import Modal from "~/components/common/modal.vue";
import RadioGroup from "~/components/common/radio-group.vue";
import TextInput from "~/components/common/text-input.vue";
import { useCreateOrderPayment, useUpdateOrderPayment } from "~/composables/api/sales/orders";
import { formatNaira } from "~/utilities/formatNaira";

const props = defineProps({
  modelValue: Boolean,
  order: Object,
  edit: Boolean,
  historyId: Number,
  outstanding: { type: Number, default: 0 },
  title: String,
  isPopup: Boolean,
});

const emit = defineEmits(["update:modelValue", "submit"]);
const outstandingBal = computed(
  () =>
    props.outstanding || Number(props.order?.total_amount) - Number(props.order?.paid_amount) || 0,
);

const form = ref({
  amount_paid: null,
  payment_method: "transfer",
  date_paid: new Date().toISOString().split("T")[0],
});

watch(
  () => props.modelValue,
  () => {
    if (props?.order && props.isPopup) {
      form.value.amount_paid = Number(props.order?.total_amount || 0);
    }
  },
);

const { mutate: updatePayment, isPending: isUpdating } = useUpdateOrderPayment();
const { mutate: createPayment, isPending: isCreating } = useCreateOrderPayment();

const amountError = ref("");

const onSubmit = async () => {
  // sending outstanding balance as 0 to avoid issues with backend negative amounts
  const payload = { ...form.value, outstanding: 0, order: props.order?.id };

  const mutation = props.edit ? updatePayment : createPayment;

  const data = props.edit
    ? { orderId: props.order.id, payload: { ...payload, payment_history_id: props.historyId } }
    : { orderId: props.order.id, payload };

  mutation(data, {
    onSuccess: () => {
      toast.success(`Payment ${props.edit ? "UPDATED" : "CREATED"} successfully`);
      emit("submit");
      form.value = {
        amount_paid: null,
        payment_method: "transfer",
        date_paid: new Date().toISOString().split("T")[0],
      };
    },
  });
};
</script>

<template>
  <Modal
    :open="modelValue"
    :title="title || 'Add/Update Payment'"
    size="md"
    centered
    @update:open="emit('update:modelValue', $event)"
  >
    <form class="flex flex-col gap-4" @submit.prevent="onSubmit">
      <TextInput
        v-model.number="form.amount_paid"
        label="Amount Paid"
        type="number"
        required
        :max="outstandingBal || undefined"
        :hint="outstandingBal ? `Outstanding: ${formatNaira(outstandingBal)}` : ''"
        :error="amountError"
        @update:model-value="
          (v) => {
            if (v > outstandingBal)
              amountError = `Amount cannot exceed ${formatNaira(outstandingBal)}`;
            else if (v < 0) amountError = 'Amount cannot be negative';
            else if (v === null || v === '') amountError = '';
            else amountError = '';
          }
        "
      />

      <RadioGroup
        v-model="form.payment_method"
        label="Payment Mode"
        :options="['Transfer', 'Cash', 'POS'].map((v) => ({ label: v, value: v.toLowerCase() }))"
      />

      <TextInput v-if="!isPopup" v-model="form.date_paid" label="Date" type="date" required />

      <AppButton
        type="submit"
        :label="edit ? 'Save Changes' : 'Add Payment'"
        :loading="isCreating || isUpdating"
        :disabled="!!amountError"
        class="w-full"
      />
    </form>
  </Modal>
</template>
