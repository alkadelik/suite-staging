<script setup>
import { computed, ref } from "vue";
import { formatNaira } from "~/utilities/formatNaira";
import AppIcon from "~/components/common/app-icon.vue";
import { formatDate } from "~/utilities/formatDate";
import Modal from "~/components/common/modal.vue";
import AlertBox from "~/components/common/alert-box.vue";
import { ORDER_SHIPPING_COMPANIES } from "~/constants/orders";
import shipBubbleLogo from "~/assets/images/shipbubble.svg";
import AppButton from "~/components/common/app-button.vue";
import { toast } from "vue3-toastify";

const props = defineProps({
  order: { type: Object, default: () => ({}) },
  showItems: { type: Boolean, default: true },
});

const customerName = computed(() => {
  return (
    (props.order.customer_info?.first_name + " " + props.order.customer_info?.last_name).trim() ||
    "N/A"
  );
});

const completed = ref(1);
const isOpen = ref(false);

const onCopy = () => {
  navigator.clipboard
    .writeText(`https://shipbubble.com/track/0011`)
    .then(() => toast.success("Copied to clipboard!"))
    .catch(() => toast.error("Failed to copy."));
};
</script>

<template>
  <div
    class="bg-brand-50 border border-brand-200 p-3 rounded-xl cursor-pointer"
    @click="isOpen = true"
  >
    <div>
      <div class="flex items-start gap-2.5">
        <div class="text-sm flex-1 truncate">
          <div class="flex items-center mb-1 gap-1">
            <h4 class="font-medium text-sm truncate text-left capitalize">
              {{ customerName }}
            </h4>
            <span class="font-semibold text-sm flex-1 text-right ml-4">
              {{ formatNaira(order.shipping_price) }}
            </span>
          </div>
          <!-- Shipper -->
          <div class="flex items-center gap-2 mb-1 bg-white border border-brand-200 p-2 rounded-lg">
            <span
              class="h-10 w-10 rounded-lg flex items-center justify-center border border-brand-200"
            >
              <AppIcon name="Box1" />
            </span>
            <div class="text-sm">
              <h5 class="text-gray-900">Fez Delivery</h5>
              <span class="flex text-gray-400 items-center gap-1 text-xs">
                <AppIcon name="Star1" type="linear" size="14" />
                4.3 (243 reviews)
              </span>
            </div>
          </div>
          <!-- shipping progress -->
          <ol class="flex items-start w-full mt-3 mb-2">
            <li
              class="flex w-full items-start after:content-[''] after:w-full after:h-1 after:border-b after:border-4 after:inline-block after:mt-3.5"
              :class="
                completed >= 1
                  ? 'text-brand-500 after:border-brand-500'
                  : 'text-gray-400 after:border-gray-200'
              "
            >
              <div class="flex flex-col items-center">
                <div
                  class="flex items-center justify-center w-7 h-7 rounded-full shrink-0 mb-1"
                  :class="
                    completed >= 1 ? 'bg-brand-500/20 text-brand-500' : 'bg-error/20 text-error'
                  "
                >
                  <AppIcon :name="completed >= 1 ? 'TickCircle' : 'Location'" size="18" />
                </div>
                <div class="text-xs text-center font-medium">
                  <p class="text-brand-400">Picked Up</p>
                  <span class="text-brand-300">
                    {{ formatDate(new Date()) }}
                  </span>
                </div>
              </div>
            </li>
            <li
              class="flex w-full items-start after:content-[''] after:w-full after:h-1 after:border-b after:border-4 after:inline-block after:mt-3.5"
              :class="
                completed >= 2
                  ? 'text-brand-500 after:border-brand-500'
                  : 'text-gray-400 after:border-gray-200'
              "
            >
              <div class="flex flex-col items-center">
                <div
                  class="flex items-center justify-center w-7 h-7 rounded-full shrink-0 mb-1"
                  :class="
                    completed >= 2
                      ? 'bg-brand-500/20 text-brand-500'
                      : 'bg-amber-600/20 text-amber-600'
                  "
                >
                  <AppIcon :name="completed >= 2 ? 'TickCircle' : 'TruckTime'" size="18" />
                </div>
                <div class="text-xs text-center font-medium">
                  <p class="text-brand-400">In transit</p>
                  <span class="text-brand-300"> In Progress </span>
                </div>
              </div>
            </li>
            <li class="flex items-start">
              <div class="flex flex-col items-center">
                <div
                  class="flex items-center justify-center w-7 h-7 rounded-full shrink-0 mb-1"
                  :class="
                    completed >= 3
                      ? 'bg-brand-500/20 text-brand-500'
                      : 'bg-gray-300/20 text-gray-400'
                  "
                >
                  <AppIcon :name="completed >= 3 ? 'TickCircle' : 'TruckTick'" size="18" />
                </div>
                <div class="text-xs text-center font-medium">
                  <p class="text-brand-400">Delivered</p>
                  <span class="text-brand-300"> In Progress </span>
                </div>
              </div>
            </li>
          </ol>
        </div>
      </div>
    </div>

    <!-- Details Modal  -->
    <Modal
      :open="isOpen"
      title="Shipping Details"
      size="md"
      content-class="!p-0"
      @update:open="isOpen = false"
    >
      <template #title>
        <div class="flex justify-between">
          <h2 class="font-semibold">Shipping Details</h2>
        </div>
      </template>
      <div class="text-sm bg-error/10 border-y border-error text-black p-2 text-center">
        Provided by
        <img :src="shipBubbleLogo" alt="Shipbubble" class="h-5 inline-block align-middle ml-1" />
      </div>

      <div class="space-y-4 text-brand-400 p-4">
        <AlertBox
          variant="warning"
          label="Heads Up!"
          text="Select the items that have been returned back to store"
          class="mb-6"
        >
          For help with your delivery, please reach out to Shipbubble at
          <a class="text-brand-500 underline" href="mailto:email@shipbubble.com">
            email@shipbubble.com </a
          >. Leyyow does not handle delivery directly.
        </AlertBox>
        <!-- Shipping Summary -->
        <div class="my-5 rounded-lg bg-brand-50 p-3 border border-brand-200 text-sm">
          <div class="space-y-3">
            <div class="flex justify-between items-center">
              <span>Delivery Ref:</span>
              <span class="text-right font-medium flex gap-2 items-center">
                0012342
                <AppIcon name="Copy" size="16" class="cursor-pointer" />
              </span>
            </div>
            <div class="flex justify-between items-center">
              <span>Receiver Name:</span>
              <span class="text-right font-medium"> Abdulraheem Abdulsor </span>
            </div>
            <div class="flex justify-between items-center">
              <span>Receiver Phone:</span>
              <span class="text-right font-medium"> +2348012345678 </span>
            </div>
            <div class="flex justify-between items-center">
              <span>Company:</span>
              <span class="text-right font-medium">
                {{
                  ORDER_SHIPPING_COMPANIES.find((com) => com.value == order.shipping_company)
                    ?.label || order?.shipping_company
                }}
              </span>
            </div>
            <div class="flex justify-between items-center">
              <span>Address:</span>
              <span class="text-right font-medium">
                {{ order.customer_info?.line1 || "N/A" }}
              </span>
            </div>
            <div class="flex justify-between items-center">
              <span>Cost:</span>
              <span class="text-right font-medium">
                {{ formatNaira(order.shipping_price) }}
              </span>
            </div>
            <div class="flex justify-between items-center">
              <span>Tracking Link:</span>
              <span class="text-right font-medium flex gap-2 items-center">
                <a
                  href="https://shipbubble.com/track/0011"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="text-brand-500 underline"
                >
                  https://shipbubble.com/track/0011
                </a>
                <AppIcon name="Copy" size="16" class="cursor-pointer" @click="onCopy" />
              </span>
            </div>
          </div>
        </div>

        <div class="my-5 rounded-lg bg-brand-50 p-3 border border-brand-200 text-sm">
          <div class="flex justify-between items-center mb-3">
            <span>Pick up date:</span>
            <span class="text-right font-medium">
              {{ new Date().toLocaleDateString("en-GB").replace(/\//g, "-") }}
            </span>
          </div>
          <div class="flex justify-between items-center">
            <span>Delivered by:</span>
            <span class="text-right font-medium">
              {{ new Date().toLocaleDateString("en-GB").replace(/\//g, "-") }}
            </span>
          </div>
        </div>

        <AppButton label="Track Order" class="w-full" />
      </div>
    </Modal>
  </div>
</template>
