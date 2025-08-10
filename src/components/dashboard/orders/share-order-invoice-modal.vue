<script setup>
import { Icon } from "@iconify/vue";
import { computed } from "vue";
import { toast } from "vue3-toastify";
import Modal from "~/components/common/modal.vue";
import { useSendOrderInvoice, useSendOrderReceipt } from "~/composables/api/sales/orders";
import { formatNaira } from "~/utilities/formatNaira";

const props = defineProps({ modelValue: Boolean, order: Object });
const emit = defineEmits(["update:modelValue"]);

const orderDetails = computed(() => [
  { icon: "solar:tag-bold-duotone", label: "Order number", value: "#" + props.order?.order_ref },
  {
    icon: "solar:letter-bold-duotone",
    label: "Email",
    value: props?.order?.customer_info?.email || "N/A",
  },
  {
    icon: "solar:calendar-bold-duotone",
    label: "Date",
    value: new Date(props?.order?.order_date).toDateString(),
  },
  { icon: "uim:box", label: "Products", value: props.order?.items_count + " item(s)" },
  {
    icon: "mingcute:card-pay-fill",
    label: "Total amount",
    value: formatNaira(props.order?.products_total, true),
  },
]);

const onCopy = () => {
  const paymentLink = window.location.origin + "/pay/" + props.order?.id;
  navigator.clipboard
    .writeText(paymentLink)
    .then(() => toast.success("Payment link copied to clipboard!"))
    .catch(() => toast.error("Failed to copy payment link"));
};

const { mutate: sendOrderInvoice, isPending: isSendingInvoice } = useSendOrderInvoice();
const onSendInvoice = () => {
  sendOrderInvoice(props?.order?.id, {
    onSuccess: () => {
      toast.success("Invoice sent to customer!");
    },
  });
};

const { mutate: sendOrderReceipt, isPending: isSendingReceipt } = useSendOrderReceipt();
const onSendReceipt = () => {
  sendOrderReceipt(props?.order?.id, {
    onSuccess: () => {
      toast.success("Receipt sent to customer!");
    },
  });
};

const actionList = computed(() => {
  const actions = [];
  //  invoice actions if payment status is not paid (1)
  if (props.order?.payment_status !== 1) {
    actions.push({ label: "Copy invoice link", icon: "solar:copy-bold-duotone", action: onCopy });
    actions.push({
      label: isSendingInvoice.value ? "Sending invoice..." : "Send invoice",
      disabled: isSendingInvoice.value,
      icon: "mingcute:card-pay-fill",
      action: onSendInvoice,
    });
  }
  // Receipt action (for status 1 and 2)
  if (props.order?.payment_status !== 0) {
    actions.push({
      label: isSendingReceipt.value ? "Sending receipt..." : "Send receipt",
      disabled: isSendingReceipt.value,
      icon: "solar:file-send-bold-duotone",
      action: onSendReceipt,
    });
  }

  return actions;
});
</script>

<template>
  <Modal
    :open="modelValue"
    :title="
      order?.payment_status === 1
        ? 'Share Receipt'
        : order?.payment_status === 2
          ? 'Share Invoice/Receipt'
          : 'Share Invoice'
    "
    size="md"
    @update:open="emit('update:modelValue', $event)"
  >
    <div class="mb-4 flex gap-2 items-center border-b border-brand-200 pb-3">
      <span class="h-12 w-12 rounded-lg bg-brand-200 flex items-center justify-center">
        <Icon icon="duo-icons:user" class="text-brand-500 h-8 w-8" />
      </span>
      <div class="flex-1 text-sm">
        <h3 class="font-medium capitalize">
          {{ order?.customer_info?.first_name + " " + order?.customer_info?.last_name }}
        </h3>
        <p class="text-brand-400">{{ order?.customer_info?.phone || "--" }}</p>
      </div>
    </div>

    <div class="mb-6 text-sm">
      <div
        v-for="(item, v) in orderDetails"
        :key="v"
        class="flex justify-between gap-1 py-3"
        :class="v == 4 ? 'border-y border-brand-200' : ''"
      >
        <div class="inline-flex gap-2 items-center text-brand-400">
          <Icon :icon="item.icon" class="h-5 w-5 text-brand-300" />
          <p>{{ item.label }}</p>
        </div>
        <span class="text-right">{{ item.value }}</span>
      </div>
    </div>

    <div class="bg-white p-1.5 rounded-lg divide-y divide-brand-200">
      <button
        v-for="act in actionList"
        :key="act.label"
        type="button"
        class="flex items-center gap-2 text-brand-500 text-sm py-3 px-2 w-full hover:bg-brand-50 disabled:cursor-not-allowed"
        :disabled="act.disabled"
        @click="act.action"
      >
        <Icon :icon="act.icon" class="h-5 w-5 text-brand-300" />
        {{ act.label }}
      </button>
    </div>
  </Modal>
</template>
