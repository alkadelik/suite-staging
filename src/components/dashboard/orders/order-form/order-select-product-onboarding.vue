<template>
  <div class="relative">
    <!-- first modal  -->
    <AppButton
      v-if="onboardingStore.modalIsVisible && showFirstModal"
      icon="mdi:plus"
      small
      label="New product"
      class="flex-shrink-0 z-50 !absolute right-0 top-0"
      @click="emit('showAddProduct')"
    />
    <img
      v-if="onboardingStore.modalIsVisible && showFirstModal"
      src="../../../../assets/images/arrow.gif"
      class="z-50 w-7 h-auto absolute right-10 top-16"
      style="transform: rotate(200deg)"
    />
    <OnboardingModal
      v-if="showFirstModal"
      button-text="Okay"
      :show-backdrop="true"
      :show-button="false"
      top="43vh"
    >
      <template #header>
        <div class="flex h-28 items-center justify-center">
          <div class="flex gap-4 justify-center items-center h-full">
            <img
              src="../../../../assets/images/product-1.png"
              alt="Image 1"
              class="w-12 h-12 object-cover rounded-md transition-transform duration-500 animate-image-zoom"
            />
            <img
              src="../../../../assets/images/product-2.png"
              alt="Image 2"
              class="w-12 h-12 object-cover rounded-md transition-transform duration-500 animate-image-zoom"
              style="animation-delay: 2s"
            />
            <img
              src="../../../../assets/images/product-3.png"
              alt="Image 3"
              class="w-12 h-12 object-cover rounded-md transition-transform duration-500 animate-image-zoom"
              style="animation-delay: 4s"
            />
          </div>
        </div>
      </template>

      <template #body>
        <h5 class="font-semibold mb-2">You don’t have any products yet so let’s add one.</h5>
        <div class="text-sm mb-4">
          You would normally add products via the
          <AppButton
            icon="mdi:plus"
            class="!rounded-xl border-4 border-brand-200 !w-7 !h-7 !cursor-default hover:bg-brand-500 mt-2 inline-block"
            icon-class="!h-4 !w-4"
            small
          />
          button in the toolbar. However, when you’re in the middle of creating an order, use the
          <div
            class="text-xs px-1.5 py-1 bg-brand-500 text-white font-semibold inline-block rounded-md"
          >
            <Icon icon="mdi:plus" class="inline-block mb-1" /> New Product
          </div>
          shortcut.
        </div>
      </template>
    </OnboardingModal>

    <!-- second modal  -->
    <OnboardingModal v-if="showSecondModal" button-text="Okay" :show-backdrop="true" top="53vh">
      <template #header>
        <div class="flex h-28 items-center justify-center">
          <div class="flex gap-4 justify-center items-center h-full">
            <img
              src="../../../../assets/images/product-1.png"
              alt="Image 1"
              class="w-12 h-12 object-cover rounded-md transition-transform duration-500 animate-image-zoom"
            />
            <img
              src="../../../../assets/images/product-2.png"
              alt="Image 2"
              class="w-12 h-12 object-cover rounded-md transition-transform duration-500 animate-image-zoom"
              style="animation-delay: 2s"
            />
            <img
              src="../../../../assets/images/product-3.png"
              alt="Image 3"
              class="w-12 h-12 object-cover rounded-md transition-transform duration-500 animate-image-zoom"
              style="animation-delay: 4s"
            />
          </div>
        </div>
      </template>

      <template #body>
        <h5 class="font-semibold mb-2">NICE! You have added your first product.</h5>
        <div class="text-sm mb-4">
          Select one or more products to be added to this order, then tap
          <div
            class="text-xs px-1.5 py-1 bg-brand-500 text-white font-semibold inline-block rounded-md"
          >
            Go to Cart
          </div>
        </div>
      </template>
    </OnboardingModal>
  </div>
</template>
<script setup>
import OnboardingModal from "~/components/common/onboarding-modal.vue";
import { useOnboardingStore } from "~/stores/onboarding";
import AppButton from "~/components/common/app-button.vue";
import { Icon } from "@iconify/vue";
import { onMounted, watch } from "vue";

const onboardingStore = useOnboardingStore();
const emit = defineEmits(["showAddProduct"]);

const props = defineProps({
  showFirstModal: {
    type: Boolean,
    default: false,
  },
  showSecondModal: {
    type: Boolean,
    default: false,
  },
  trigger: {
    type: Boolean,
    default: false,
  },
});

onMounted(() => {
  if (props.trigger) {
    onboardingStore.openModal();
  }
});

watch(
  () => props.showSecondModal,
  (newVal) => {
    if (newVal) {
      onboardingStore.openModal();
    }
  },
);
</script>
