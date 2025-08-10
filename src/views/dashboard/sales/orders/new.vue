<script setup>
import { computed, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { toast } from "vue3-toastify";
import StepperWizard from "~/components/common/stepper-wizard.vue";
import OrderProductVariantSelectionForm from "~/components/dashboard/orders/order-form/order-product-variant-selection-form.vue";
import OrderSelectCustomerForm from "~/components/dashboard/orders/order-form/order-select-customer-form.vue";
import OrderSelectProductForm from "~/components/dashboard/orders/order-form/order-select-product-form.vue";
import { useCreateOrder, useCreateShippingOrder } from "~/composables/api/sales/orders";
import { useAuthStore } from "~/stores/auth";
import { useSalesStore } from "~/stores/sales";
import { createOrderRef, handlePayStackPayment } from "~/utilities/orders";
import OrderPaymentForm from "~/components/dashboard/orders/order-form/order-payment-form.vue";
import OrderShippingForm from "~/components/dashboard/orders/order-form/order-shipping-form.vue";

const salesStore = useSalesStore();
const currentStep = ref(0);

const selectedCustomerId = ref(null);
const customerObj = ref(null);
const selectedOrderItems = ref([]);

// Calculate total order amount
const totalProductAmount = computed(() =>
  selectedOrderItems.value.reduce((sum, item) => sum + item.price_sold * (item.quantity || 1), 0),
);
const totalAmount = computed(() =>
  form.value.shipping_owner
    ? totalProductAmount.value + Number(form.value.shipping_price)
    : totalProductAmount.value,
);

// ORDER FORM
const form = ref({
  payment_status: 1,
  payment_mode: { label: "Cash", value: 0 },
  paid_amount: null,
  shipping_price: null,
  channel: { label: "Store/Walk-in", value: 0 },
  order_date: new Date().toISOString().slice(0, 10),
  status: 1,
  shipping_mode: true,
  shipping_owner: 1,
  shipping_company: null,
  shipping_provider: "manual",
  shipping_address: "",
  shipping_courier: null,
  shipping_rate_token: null,
  shipping_payment_reference: null,
});

const { user } = useAuthStore();
const router = useRouter();

const { mutate: createOrder, isPending: loading } = useCreateOrder();
const { mutate: createShipment, isPending: loadingShipment } = useCreateShippingOrder();

// Submit Order
const submitOrder = () => {
  const orderData = {
    store: user?.store?.id,
    channel: form.value.channel?.value,
    customer: selectedCustomerId.value,
    status: form.value.status,
    fulfilled: form.value.status == 1 ? totalItemsQuantity.value : 0,
    order_ref: createOrderRef(user?.store?.id, selectedOrderItems.value.length),
    order_date: form.value.order_date,
    paid_amount: form.value.paid_amount,
    payment_status: form.value.payment_status,
    payment_mode: form.value.payment_mode?.value,
    products_total: totalProductAmount.value,
    total_amount: totalAmount.value,
    shipping_mode: form.value.shipping_mode,
    shipping_owner: form.value.shipping_owner,
    ...(form.value.shipping_owner
      ? {
          shipping_price: form.value.shipping_price || 0,
          shipping_company:
            form.value.shipping_provider === "manual"
              ? form.value.shipping_company?.value
              : form.value.shipping_courier?.courier_name,
          shipping_provider: form.value.shipping_provider,
          shipping_address: form.value.shipping_address || "",
          shipping_courier: form.value.shipping_courier?.courier_name || null,
        }
      : {
          shipping_price: 0,
          shipping_address: "",
          shipping_courier: null,
        }),
    items_count: totalItemsQuantity.value,
    unique_items: selectedOrderItems.value.length,
    items: selectedOrderItems.value.map((item, index) => {
      const selected_variant = {};
      Object.entries(item.variants_options).forEach(([key, val], i) => {
        selected_variant[`var${i + 1}name`] = key;
        selected_variant[`selected_option${i + 1}`] = val.value;
      });
      return {
        index,
        note: item.note,
        product: item.product,
        productid: item.product,
        ...selected_variant,
        qty: item.quantity,
        delivered_qty: form.value.status ? item.quantity : 0,
        price_sold: item.price_sold,
        selected_position: index + 1,
        has_feedback: false,
        status: form.value.status,
        sku: Object.keys(item.variants_options).length
          ? item.sku.find((sku) => {
              const opts = [
                selected_variant.selected_option1,
                selected_variant.selected_option2,
                selected_variant.selected_option3,
              ].filter(Boolean);

              return opts.every((opt, index) => {
                const optionKey = `option${index + 1}`;
                return sku[optionKey]?.includes(opt);
              });
            })?.id
          : item.sku[0]?.id,
        is_returned: false,
      };
    }),
  };

  createOrder(orderData, {
    onSuccess: (orderRes) => {
      toast.success("Order submitted successfully!");
      salesStore.setLatestOrder({ id: orderData.order_ref, timestamp: Date.now() });
      //collect payment for shipment and create if shipping provider is shipbubble
      if (form.value.shipping_mode && form.value.shipping_provider === "shipbubble") {
        const { customer_name, customer_email, customer_phone } = form.value;
        handlePayStackPayment(
          {
            shipping_price: form.value.shipping_price,
            customer_name:
              customer_name || customer_phone || "Customer " + selectedCustomerId.value,
            customer_email,
          },
          (res) => {
            // create shipment order
            createShipment(
              {
                order: orderRes?.data.id,
                rate: form.value.shipping_rate_token,
                courier: form.value.shipping_courier,
                payment_reference: res.reference,
              },
              {
                onSuccess: () => {
                  toast.success("Shipment created successfully!");
                  router.push("/dashboard/sales/orders");
                },
                onError: () => {
                  toast.info("Order created, but failed to create shipment");
                  router.push("/dashboard/sales/orders");
                },
              },
            );
          },
        );
      } else {
        router.push("/dashboard/sales/orders");
      }
    },
  });
};

// selected items skuData... array of { skuId, selectedQty}
const getSelectedSkuData = computed(() => {
  return selectedOrderItems.value.map((item) => {
    const selected_variant = {};
    Object.entries(item.variants_options).forEach(([key, val], i) => {
      selected_variant[`var${i + 1}name`] = key;
      selected_variant[`selected_option${i + 1}`] = val.value;
    });

    const skuId = Object.keys(item.variants_options).length
      ? item.sku.find((sku) => {
          const opts = [
            selected_variant.selected_option1,
            selected_variant.selected_option2,
            selected_variant.selected_option3,
          ].filter(Boolean);

          return opts.every((opt, index) => {
            const optionKey = `option${index + 1}`;
            return sku[optionKey]?.includes(opt);
          });
        })?.id
      : item.sku[0]?.id;

    return {
      skuId,
      selectedQty: item.quantity,
    };
  });
});

watch(
  () => form.value.payment_status,
  (v) => {
    if (v == 1) form.value.paid_amount = totalAmount.value;
    else form.value.paid_amount = 0;
  },
  { deep: true, immediate: true },
);

watch(
  totalAmount,
  (v) => {
    if (form.value.payment_status == 1) form.value.paid_amount = v;
    else form.value.paid_amount = 0;
  },
  { deep: true, immediate: true },
);

const totalItemsQuantity = computed(() =>
  selectedOrderItems.value.reduce((acc, item) => acc + item.quantity, 0),
);
</script>

<template>
  <div>
    <StepperWizard
      v-model="currentStep"
      :steps="['Product', 'Variant', 'Customer', 'Shipping', 'Payment']"
      show-labels
    >
      <template #default="{ step, onPrev, onNext }">
        <OrderSelectProductForm
          v-if="step === 0"
          :selected-items="selectedOrderItems"
          @select="(d) => (selectedOrderItems = d)"
          @next="onNext"
        />

        <OrderProductVariantSelectionForm
          v-if="step === 1"
          v-model:selected-items="selectedOrderItems"
          :total-product-amount="totalProductAmount"
          :total-items-quantity="totalItemsQuantity"
          @prev="onPrev"
          @next="onNext"
          @update="(d) => (selectedOrderItems = d)"
        />

        <OrderSelectCustomerForm
          v-if="step === 2"
          :selected="selectedCustomerId"
          @select="
            (customer) => {
              selectedCustomerId = customer.id;
              customerObj = customer;
            }
          "
          @prev="onPrev"
          @next="onNext"
        />

        <OrderShippingForm
          v-if="step === 3"
          v-model="form"
          :total-amount="totalAmount"
          :total-product-amount="totalProductAmount"
          :total-items-quantity="totalItemsQuantity"
          :loading="loading"
          :selected-items-sku="getSelectedSkuData"
          :customer="customerObj"
          @prev="onPrev"
          @submit="onNext"
        />

        <OrderPaymentForm
          v-if="step === 4"
          v-model="form"
          :total-amount="totalAmount"
          :total-product-amount="totalProductAmount"
          :total-items-quantity="totalItemsQuantity"
          :customer="customerObj"
          :loading="loading || loadingShipment"
          @prev="onPrev"
          @submit="submitOrder"
        />
      </template>
    </StepperWizard>
  </div>
</template>
