<template>
  <div v-if="showModal">
    <!-- first step  -->
    <OnboardingModal
      v-if="step === 1"
      button-text="Next"
      :show-backdrop="true"
      top="53vh"
      :current-step="step"
      :total-steps="2"
    >
      <template #header>
        <div class="flex h-32 items-center justify-center">
          <div class="flex gap-4 justify-center items-center h-full overflow-hidden">
            <img
              src="../../../../assets/images/avatar-image.png"
              alt="Image 1"
              class="w-12 h-12 object-cover rounded-md animate-avatar-shift"
            />
            <img
              src="../../../../assets/images/customer-card.png"
              alt="customer card"
              class="w-full h-12 object-cover rounded-md animate-card-approach"
            />
          </div>
        </div>
      </template>

      <template #body>
        <p class="text-sm mb-4">
          On this page, you would link a customer to this order. You don’t have any customers yet so
          lets add one.
        </p>
      </template>
    </OnboardingModal>

    <!-- second step  -->
    <OnboardingModal
      v-if="step === 2"
      button-text="Okay"
      :show-backdrop="false"
      top="43vh"
      :current-step="step"
      :total-steps="2"
    >
      <template #header>
        <div class="flex h-32 items-center justify-center">
          <div class="flex gap-4 justify-center items-center h-full overflow-hidden">
            <img
              src="../../../../assets/images/avatar-image.png"
              alt="Image 1"
              class="w-12 h-12 object-cover rounded-md animate-avatar-shift"
            />
            <img
              src="../../../../assets/images/customer-card.png"
              alt="customer card"
              class="w-full h-12 object-cover rounded-md animate-card-approach"
            />
          </div>
        </div>
      </template>

      <template #body>
        <div class="text-sm mb-4">
          <div class="mb-2">
            Tap
            <div
              class="text-xs px-1.5 py-1 bg-brand-500 text-white font-semibold inline-block rounded-md"
            >
              Add Customer
            </div>
            to add a customer. If you don't know the customer's details, use the default [unknown]
            customer provided.
          </div>

          <AlertBox label="Note" class="-mb-5" />

          <div>
            You can also add customers via the
            <AppButton
              icon="mdi:plus"
              class="!rounded-xl border-4 border-brand-200 !w-7 !h-7 !cursor-default hover:bg-brand-500 mt-2 inline-block"
              icon-class="!h-4 !w-4"
              small
            />
            button in the toolbar.
          </div>
        </div>
      </template>
    </OnboardingModal>
  </div>
</template>
<script setup>
import OnboardingModal from "../../../common/onboarding-modal.vue";
import { useOnboardingStore } from "~/stores/onboarding";
import { ref, watch, onMounted } from "vue";
import AlertBox from "../../../common/alert-box.vue";
import AppButton from "../../../common/app-button.vue";

const onboardingStore = useOnboardingStore();
const step = ref(1);

const props = defineProps({
  showModal: {
    type: Boolean,
    required: true,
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
      onboardingStore.openModal();
      step.value++;
    }
  },
);
</script>
