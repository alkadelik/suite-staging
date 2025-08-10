<script setup>
import { computed, watch } from "vue";
import AppButton from "~/components/common/app-button.vue";
import LoadingIcon from "~/components/common/loading-icon.vue";
import Modal from "~/components/common/modal.vue";
import { useGetOrderPaymentHistory } from "~/composables/api/sales/orders";
import { formatNaira } from "~/utilities/formatNaira";

const props = defineProps({ modelValue: Boolean, order: Object });
const emit = defineEmits(["update:modelValue", "add"]);

const orderId = computed(() => props.order?.id);

const { data: paymentHistory, isFetching, refetch } = useGetOrderPaymentHistory(orderId);

watch(
  () => props.modelValue,
  (isOpen) => {
    if (isOpen && orderId.value) refetch();
  },
);

const currentOutstanding = computed(
  () => paymentHistory.value?.[paymentHistory.value?.length - 1]?.outstanding || 0,
);
</script>

<template>
  <Modal
    :open="modelValue"
    title="Payment History"
    size="md"
    @update:open="emit('update:modelValue', $event)"
  >
    <div class="mb-4">
      <h3 class="text-sm text-brand-400">Order Total</h3>
      <p class="font-semibold text-xl">{{ formatNaira(order?.total_amount, true) }}</p>
    </div>

    <section>
      <div class="flex justify-between mb-2 items-center">
        <h4>Payment History</h4>
        <AppButton
          v-if="currentOutstanding"
          small
          label="Add"
          @click="emit('add', currentOutstanding)"
        />
      </div>

      <LoadingIcon v-if="isFetching" icon-class="!h-10 !w-10" class="!py-3" />

      <template v-else>
        <table
          v-if="paymentHistory?.length"
          class="table-auto border-collapse w-full border border-brand-200 bg-brand-50 rounded-md"
          cellpadding="8"
        >
          <thead>
            <tr class="text-xs text-brand-300">
              <th class="px-2 py-1.5 border border-brand-200 font-medium">Date</th>
              <th class="px-2 py-1.5 border border-brand-200 font-medium">Amount</th>
              <th class="px-2 py-1.5 border border-brand-200 font-medium">Method</th>
              <th class="px-2 py-1.5 border border-brand-200 font-medium">Outstanding</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="payment in paymentHistory" :key="payment.id" class="text-xs">
              <td class="px-2 py-1.5 border border-brand-200">
                {{ new Date(payment.date_paid).toLocaleDateString("en-GB") }}
              </td>
              <td class="px-2 py-1.5 border border-brand-200">
                {{ formatNaira(payment.amount_paid) }}
              </td>
              <td class="px-2 py-1.5 border border-brand-200">{{ payment.payment_method }}</td>
              <td class="px-2 py-1.5 border border-brand-200 text-error">
                {{ formatNaira(payment.outstanding) }}
              </td>
            </tr>
          </tbody>
        </table>

        <p v-else class="text-center text-gray-500 py-6">No payment history found.</p>
      </template>
    </section>
  </Modal>
</template>
