<script setup>
import { computed } from "vue";
import { useRoute } from "vue-router";
import { toast } from "vue3-toastify";
import AppButton from "~/components/common/app-button.vue";
import AppIcon from "~/components/common/app-icon.vue";
import LoadingIcon from "~/components/common/loading-icon.vue";
import SuccessModal from "~/components/others/success-modal.vue";
import { useGetPublicOrderById } from "~/composables/api/sales/orders";
import { ORDER_SHIPPING_COMPANIES } from "~/constants/orders";
import { formatNaira } from "~/utilities/formatNaira";

const route = useRoute();
const { data: orderData, isFetching, isPending } = useGetPublicOrderById(route.params.id);

const getSelectedVariant = (item) => {
  const selectedOptions = [
    item.selected_option1,
    item.selected_option2,
    item.selected_option3,
  ].filter(Boolean);
  if (selectedOptions.length) return selectedOptions.join(", ");
  return null;
};

const getSelectedSku = (item) => {
  if (item.sku) return item.product_info.sku.find((sku) => sku.id === item.sku);
  if (item.product_info.sku.length > 1) {
    return item.product_info.sku.find((sku) => {
      return (
        sku.option1 === item.selected_option1 &&
        sku.option2 === item.selected_option2 &&
        sku.option3 === item.selected_option3
      );
    });
  }
  return item.product_info.sku[0];
};

const totalOrderDiscount = computed(() => {
  return orderData.value?.order.items.reduce((total, item) => {
    const selectedSku = getSelectedSku(item);
    if (selectedSku && selectedSku.price > item.price_sold) {
      return total + (selectedSku.price - item.price_sold) * item.qty;
    }
    return total;
  }, 0);
});

const isShipBubble = computed(() => {
  const provider = orderData.value?.order.shipping_provider?.toLowerCase();
  return ["automatic", "shipbubble"].includes(provider);
});

const customerName = computed(() => {
  const customer = orderData.value?.customer || orderData.value?.order.customer_info;
  if (!customer) return "Unknown Customer";
  return `${customer.first_name || ""} ${customer.last_name || ""}`.trim();
});

const paystackCheckoutUrl = computed(() => {
  const paystackLink = orderData.value?.paystack_payment_link;
  if (paystackLink.startsWith("https")) return paystackLink;
  else return `https://checkout.paystack.com/${paystackLink}`;
});

const merchantName = computed(() => {
  return orderData.value?.order.store || "Leyyow";
});
</script>

<template>
  <div class="w-full bg-brand-100 text-brand-400 h-screen overflow-y-auto flex flex-col">
    <header class="bg-white p-4 flex items-center justify-between">
      <RouterLink to="/">
        <img src="/leyyow_logo.svg" alt="Leyyow Logo" class="h-6" />
      </RouterLink>
      <RouterLink to="/auth/signup" class="font-semibold text-sm underline">
        Create payment links
      </RouterLink>
    </header>

    <div
      v-if="isFetching || isPending || !orderData"
      class="my-auto flex flex-col items-center justify-center gap-4 p-4"
    >
      <LoadingIcon v-if="isFetching || isPending" />

      <div v-else class="flex flex-col items-center justify-center text-center max-w-md">
        <AppIcon name="ReceiptItem" size="80" />
        <h3 class="font-semibold mt-3 text-lg">We couldn't find that order.</h3>
        <p class="mt-1 mb-4 text-sm">
          If you're trying to pay for an order, please check the link or contact
          <span class="font-medium">{{ merchantName }}</span> if you think this is a mistake.
        </p>
        <div class="flex gap-3">
          <AppButton>
            <AppIcon name="Sms" />
            Send an email
          </AppButton>
          <AppButton>
            <AppIcon name="Call" />
            Call us
          </AppButton>
        </div>
      </div>
    </div>

    <!-- Content -->
    <div v-else class="p-5">
      <h3 class="text-xl font-bold mb-2">Order Details</h3>
      <p class="mb-6">
        Take a quick look at your order{{
          orderData?.order.payment_status === 1 ? ":" : ", then hit 'Pay' when you're ready."
        }}
      </p>

      <!-- Order Summary -->
      <div class="my-5 rounded-lg bg-brand-50 p-3 border border-brand-200 text-sm">
        <div class="text-sm text-brand-300 mb-2 flex justify-between">
          <span>
            Order <b class="text-brand-400">#{{ orderData?.order.order_ref }}</b>
          </span>
          <span>
            {{ new Date(orderData?.order.order_date).toLocaleDateString("en-GB") }}
          </span>
        </div>

        <!-- Order Items -->
        <div class="space-y-4 py-2">
          <!-- Item 1 -->
          <div
            v-for="item in orderData?.order.items"
            :key="item.id"
            class="flex items-center gap-3"
          >
            <img
              :src="item.images?.[0]?.image || 'https://placehold.co/600x400/png'"
              :alt="item.product_info?.product_name || item.id"
              class="w-12 h-12 object-cover rounded"
            />
            <div class="flex-1">
              <p class="m-0 mb-1">{{ item.product_info?.product_name || "Unknown Product" }}</p>
              <p class="m-0 mb-1 text-brand-300">
                {{ getSelectedVariant(item) || "-" }}
              </p>
            </div>
            <div class="text-right">
              <p class="m-0 mb-1 font-semibold">
                <s
                  v-if="getSelectedSku(item)?.price > item.price_sold"
                  class="text-brand-300 font-normal mr-1"
                >
                  {{ formatNaira(getSelectedSku(item).price) }}
                </s>
                {{ formatNaira(item.price_sold) }}
              </p>
              <p class="m-0 mb-1 text-brand-300">Qty: {{ item.qty }}</p>
            </div>
          </div>
        </div>

        <div class="border-b border-brand-200 my-4"></div>

        <!-- Items Cost -->
        <div class="mt-5">
          <div
            class="w-full rounded-lg text-base p-3 bg-white text-brand-300 border border-brand-200"
          >
            <div class="flex justify-between items-center pb-4">
              <span>Subtotal ({{ orderData?.order.items_count }} items):</span>
              <span class="text-right font-semibold text-brand-400">
                <s v-if="totalOrderDiscount > 0" class="font-normal mr-1 text-brand-300">
                  {{ formatNaira(totalOrderDiscount) }}
                </s>
                {{ formatNaira(orderData?.order.products_total) }}
              </span>
            </div>
            <div
              v-if="orderData?.order.shipping_mode"
              class="flex justify-between items-center pb-4"
            >
              <span>
                Shipping ({{
                  ORDER_SHIPPING_COMPANIES.find(
                    (com) => com.value == orderData?.order.shipping_company,
                  )?.label || orderData?.order.shipping_company
                }}):
              </span>
              <span class="text-right font-semibold text-brand-400">
                {{ formatNaira(orderData?.order.shipping_price) }}
              </span>
            </div>
            <div class="border-b border-brand-200 mb-4"></div>
            <div class="flex justify-between items-center">
              <span class="font-medium text-xl">Total Amount:</span>
              <span class="text-right text-xl font-bold text-brand-500">
                {{ formatNaira(orderData?.order.total_amount) }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Merchant/Customer Details -->
      <div class="my-5 rounded-lg bg-brand-50 p-3 border border-brand-200 text-sm">
        <div class="text-sm text-brand-300">Merchant Details</div>
        <div class="flex justify-between items-center py-3">
          <span>Name:</span>
          <span class="text-right font-medium">#{{ orderData?.order.store }}</span>
        </div>
        <div class="flex justify-between items-center">
          <span>Contact:</span>
          <span class="text-right font-medium">N/A</span>
        </div>
        <!--  -->
        <div class="border-b border-brand-200 my-4"></div>
        <!--  -->
        <div class="text-sm text-brand-300">Customer Details</div>
        <div class="flex justify-between items-center py-3">
          <span>Name:</span>
          <span class="text-right font-medium capitalize">{{ customerName }}</span>
        </div>
        <div class="flex justify-between items-center">
          <span>Contact:</span>
          <span class="text-right font-medium">
            {{ orderData?.customer?.phone || orderData?.customer?.email || "N/A" }}
          </span>
        </div>
      </div>

      <!-- Payment Details -->
      <div class="my-5 rounded-lg bg-brand-50 p-3 border border-brand-200 text-sm">
        <div class="text-sm text-brand-300">Payment Details</div>
        <div class="flex justify-between items-center py-4">
          <span>Payment Status:</span>
          <span
            class="px-3 py-1.5 rounded-full"
            :class="
              orderData?.order.payment_status === 1
                ? 'bg-brand-500/10 text-brand-500'
                : 'text-error bg-error/10'
            "
          >
            {{
              orderData?.order.payment_status === 2
                ? `Partly Paid (${formatNaira(orderData?.order.paid_amount)})`
                : orderData?.order.payment_status === 1
                  ? "Paid"
                  : "Unpaid"
            }}
          </span>
        </div>
        <div v-if="orderData?.order.payment_status !== 1" class="flex justify-between items-center">
          <span>Balance Due:</span>
          <span class="text-right font-bold">
            {{
              formatNaira(
                Number(orderData?.order.total_amount) - Number(orderData?.order.paid_amount),
              )
            }}
          </span>
        </div>
      </div>

      <!-- Shipping Summary -->
      <div
        v-if="orderData?.order?.shipping_mode"
        class="my-5 rounded-lg bg-brand-50 p-3 border border-brand-200 text-sm"
      >
        <div class="text-sm pb-3 text-brand-300">Shipping Summary</div>
        <div class="space-y-3">
          <div class="flex justify-between items-center">
            <span>Company:</span>
            <span class="text-right font-medium">
              {{
                ORDER_SHIPPING_COMPANIES.find(
                  (com) => com.value == orderData?.order.shipping_company,
                )?.label || orderData?.order.shipping_company
              }}
            </span>
          </div>
          <div class="flex justify-between items-center">
            <span>Address:</span>
            <span class="text-right font-medium">
              {{ orderData?.order.customer_info?.line1 || "N/A" }}
            </span>
          </div>
          <div class="flex justify-between items-center">
            <span>Cost:</span>
            <span class="text-right font-medium">
              {{ formatNaira(orderData?.order.shipping_price) }}
            </span>
          </div>
          <div v-if="isShipBubble" class="flex justify-between items-center">
            <span>Tracking Link:</span>
            <span class="text-right font-medium">
              <a
                href="/#"
                target="_blank"
                rel="noopener noreferrer"
                class="text-brand-500 underline"
              >
                Click here
              </a>
            </span>
          </div>
        </div>

        <div
          v-if="isShipBubble"
          class="text-sm bg-white border border-brand-200 p-2 rounded-lg text-brand-300 text-center mt-4"
        >
          Shipping is provided by
          <img
            src="https://res.cloudinary.com/do2uxmtsx/image/upload/v1752203568/shipbubble_vgrkbu.png"
            alt="Shipbubble"
            class="h-5 inline-block align-middle ml-1"
          />
        </div>

        <div v-if="isShipBubble" class="text-xs pt-3">
          For help with your delivery, please reach out to Shipbubble at
          <a class="text-brand-400" href="mailto:email@shipbubble.com">email@shipbubble.com</a>.
          Leyyow does not handle delivery directly.
        </div>
      </div>

      <!-- Call to Action -->
      <div class="my-5">
        <p v-if="orderData?.order.payment_status !== 1" class="m-0 mb-2 text-sm">
          To complete your order, click below
        </p>

        <a
          v-if="orderData?.order.payment_status !== 1"
          :href="paystackCheckoutUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="bg-brand-500 text-white px-6 py-3 cursor-pointer rounded-md no-underline block text-center font-medium hover:bg-brand-500/90 transition-colors"
          @click="
            () => {
              if (!orderData?.paystack_payment_link)
                return toast.error('Payment link is not available.');
            }
          "
        >
          Pay Now ({{ formatNaira(orderData?.order.total_amount - orderData?.order.paid_amount) }})
        </a>
        <p class="my-4 text-sm">
          Need help with anything merchant-related? Feel free to reach us at
          <a class="font-semibold text-brand-400 underline" href="tel:+234808262233">
            +234 808 262 233
          </a>
        </p>
      </div>
    </div>
    <!-- Footer -->
    <div class="p-5 pt-0">
      <footer class="p-4 bg-white border border-brand-200 rounded-lg text-sm text-center">
        <p class="mb-3">
          Create your own links and collect payments with
          <img src="/leyyow_logo.svg" alt="Leyyow Logo" class="inline h-4 align-middle ml-1" />
        </p>

        <RouterLink to="/auth/signup" class="underline font-semibold"> Start Now </RouterLink>
      </footer>
    </div>

    <!--  -->
    <SuccessModal />
  </div>
</template>
