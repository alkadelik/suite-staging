<template>
  <div v-if="showModal && onboardingStore.modalIsVisible">
    <OnboardingModal button-text="Okay" :show-backdrop="true" :show-button="false" top="30vh">
      <template #header>
        <div class="flex flex-col items-center justify-end p-2 min-h-50">
          <div class="flex-1 overflow-hidden relative">
            <div class="relative flex flex-col gap-2 bg-white p-2 rounded-md animate-slide-loop">
              <div
                v-for="item in fabMenuItems"
                :key="item.label"
                class="flex items-center gap-1 text-xs text-gray-500"
              >
                <Icon :icon="item.icon" class="w-4 h-4" />
                <span>{{ item.label }}</span>
              </div>
            </div>
          </div>
          <AppButton
            icon="mdi:plus"
            class="!rounded-2xl border-4 border-brand-200 !w-10 !h-10 !cursor-default hover:bg-brand-500 mt-2"
            small
          />
        </div>
      </template>

      <template #body>
        <p class="text-sm">
          Tap
          <AppButton
            icon="mdi:plus"
            class="!rounded-xl border-4 border-brand-200 !w-7 !h-7 !cursor-default hover:bg-brand-500 mt-2 inline-block"
            icon-class="!h-4 !w-4"
            small
          />
          at the bottom of the screen, then select <span class="font-semibold">“order”</span> from
          the options.
        </p>
      </template>
    </OnboardingModal>
    <img :src="arrow" class="z-50 w-7 h-auto absolute left-[43%] bottom-16" />
    <div class="absolute z-50 bottom-2 left-1/2 -translate-x-1/2">
      <Dropdown :items="fabMenuItems" menu-class="bottom-full -right-10">
        <template #label>
          <AppButton
            icon="mdi:plus"
            class="!rounded-2xl border-4 border-brand-200 !w-10 !h-10 hover:bg-brand-500 mt-2 z-50"
            small
          />
        </template>
      </Dropdown>
    </div>
  </div>
</template>
<script setup>
import OnboardingModal from "~/components/common/onboarding-modal.vue";
import arrow from "~/assets/images/arrow.gif";
import AppButton from "~/components/common/app-button.vue";
import { Icon } from "@iconify/vue";
import { useOnboardingStore } from "~/stores/onboarding";
import { onMounted } from "vue";
import Dropdown from "~/components/common/dropdown.vue";
import { useRouter } from "vue-router";

const router = useRouter();

const props = defineProps({
  showModal: {
    type: Boolean,
    default: false,
  },
});

const fabMenuItems = [
  {
    label: "Product",
    icon: "uim:box",
    isDisabled: true,
  },
  {
    label: "Customer",
    icon: "duo-icons:user",
    isDisabled: true,
  },
  {
    label: "Order",
    icon: "solar:bag-smile-bold-duotone",
    action: () => router.push("/dashboard/sales/orders/new"),
    isDisabled: false,
  },
  {
    label: "Expense",
    icon: "lets-icons:paper-duotone",
    isDisabled: true,
  },
  {
    label: "PopUp",
    icon: "solar:calendar-bold-duotone",
    isDisabled: true,
  },
];

const onboardingStore = useOnboardingStore();

onMounted(() => {
  if (props.showModal) {
    onboardingStore.openModal();
  }
});
</script>
