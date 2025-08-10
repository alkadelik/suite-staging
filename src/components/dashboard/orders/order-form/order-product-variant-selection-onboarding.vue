<template>
  <div v-if="showModal" class="relative">
    <!-- first step  -->
    <OnboardingModal
      v-if="step === 1"
      button-text="Next"
      :show-backdrop="true"
      top="53vh"
      :current-step="1"
      :total-steps="5"
    >
      <template #header>
        <div class="flex h-40 items-center justify-center overflow-hidden py-2 relative">
          <img
            src="../../../../assets/images/bottom-order-card-menu.svg"
            alt="options"
            class="w-24 absolute top-6 right-[70px] z-10 animate-slide-options-y"
          />
          <div
            class="flex flex-col gap-6 justify-center items-center h-11/12 overflow-hidden absolute top-9 animate-card-slide-y"
          >
            <img
              src="../../../../assets/images/top-order-card.png"
              alt="Image 1"
              class="w-full rounded-md"
            />
            <img
              src="../../../../assets/images/bottom-order-card.png"
              alt="Image 2"
              class="w-full rounded-md"
            />
          </div>
        </div>
      </template>

      <template #body>
        <p class="text-sm mb-4">
          This is the cart where you adjust the quantities and prices of products, or even add
          notes.
        </p>
      </template>
    </OnboardingModal>

    <!-- second step  -->
    <OnboardingCallout
      v-if="step === 2"
      :position-class="!hasVariants ? 'left-[165px] top-45' : 'left-[165px] top-48'"
      arrow-direction="bottom"
      :arrow-offset="5"
      button-text="Next"
      :current-step="step"
      :total-steps="5"
    >
      <p class="text-sm">
        Tap <Icon icon="solar:trash-bin-trash-bold-duotone" class="text-error inline-block" /> to
        remove an item from the cart.
      </p>
    </OnboardingCallout>

    <!-- third step  -->
    <OnboardingCallout
      v-if="step === 3"
      :position-class="!hasVariants ? '-right-32 top-72' : '-right-32 top-96'"
      arrow-direction="top"
      :arrow-offset="65"
      button-text="Next"
      :current-step="step"
      :total-steps="5"
    >
      <div class="text-sm">
        Tap
        <div
          class="border rounded-md bg-brand-100 inline-block w-20 h-6 border-gray-300 p-0 text-brand-300"
        >
          <span class="text-xs h-full border-r border-gray-300 px-1">Qty:</span>
          <span class="text-xs px-1">1</span>
        </div>
        to manually enter the quantity for the order otherwise use the
        <Icon icon="mdi:plus" class="bg-brand-200 rounded-md inline-block me-1" />
        <Icon icon="mdi:minus" class="bg-brand-200 rounded-md inline-block" /> buttons
      </div>
    </OnboardingCallout>

    <!-- forth step  -->
    <OnboardingCallout
      v-if="step === 4"
      position-class="-right-32 top-44"
      arrow-direction="top"
      :arrow-offset="95"
      button-text="Next"
      :current-step="step"
      :total-steps="5"
    >
      <p class="text-sm">
        Tap <Icon icon="tabler:dots" class="h-4 w-4 inline-block" /> on each product to view more
        options.
      </p>
    </OnboardingCallout>

    <!-- fifth step  -->
    <OnboardingCallout
      v-if="step === 5"
      position-class="-right-32 bottom-20"
      arrow-direction="bottom"
      :arrow-offset="90"
      button-text="Okay"
      :current-step="step"
      :total-steps="5"
    >
      <div class="text-sm">
        Tap
        <div
          class="text-xs px-1.5 py-1 bg-brand-500 text-white font-semibold inline-block rounded-md"
        >
          Link customer
        </div>
        when you're done with the cart.
      </div>
    </OnboardingCallout>
  </div>
</template>
<script setup>
import OnboardingModal from "~/components/common/onboarding-modal.vue";
import OnboardingCallout from "~/components/common/onboarding-callout.vue";
import { useOnboardingStore } from "~/stores/onboarding";
import { ref, watch, onMounted } from "vue";
import { Icon } from "@iconify/vue";

const onboardingStore = useOnboardingStore();
const step = ref(1);

const props = defineProps({
  showModal: {
    type: Boolean,
    required: true,
  },
  hasVariants: {
    type: Boolean,
    default: false,
  },
});

onMounted(() => {
  if (props.showModal) {
    onboardingStore.openModal();
  }
});

watch(
  () => onboardingStore.modalIsVisible,
  (isVisible) => {
    if (!isVisible && step.value === 1) {
      onboardingStore.openCallout();
      step.value++;
    }
  },
);

watch(
  () => onboardingStore.calloutIsVisible,
  (isVisible) => {
    if (!isVisible && step.value !== 5) {
      onboardingStore.openCallout();
      step.value++;
    }
  },
);
</script>
