<template>
  <div v-if="onboardingStore.calloutIsVisible">
    <!-- step one  -->
    <div v-if="step === 1 && startTour">
      <nav class="flex w-full border-y border-brand-200 absolute top-16 left-0 z-50">
        <span
          v-for="link in headerLinks"
          :key="link.title"
          :class="[
            'py-2 px-2 text-sm text-center border-r border-brand-200 last:border-0 flex items-center gap-0.5 justify-center',
            link.title === 'Sales'
              ? 'text-brand-500 bg-white flex-1'
              : 'text-brand-300 flex-1 bg-brand-100',
          ]"
        >
          <Icon :icon="link.icon" class="w-5 h-5 shrink-0" />
          <span class="truncate">{{ link.title }}</span>
        </span>
      </nav>
      <OnboardingCallout
        :position-class="'left-1/2 top-32'"
        arrow-direction="top"
        :arrow-offset="20"
        button-text="Next"
        :show-backdrop="true"
      >
        <p class="text-sm">
          <span class="font-semibold">This is the sales suite.</span> All your sales (orders)
          related activities live here.
        </p>
      </OnboardingCallout>
    </div>

    <!-- step two  -->
    <div v-if="step === 2 && startTour">
      <nav class="flex w-full border-y border-brand-200 absolute top-16 left-0 z-50">
        <span
          v-for="link in headerLinks"
          :key="link.title"
          :class="[
            'py-2 px-2 text-sm text-center border-r border-brand-200 last:border-0 flex items-center gap-0.5 justify-center',
            link.title === 'Expenses'
              ? 'text-brand-500 bg-white flex-1'
              : 'text-brand-300 flex-1 bg-brand-100',
          ]"
        >
          <Icon :icon="link.icon" class="w-5 h-5 shrink-0" />
          <span class="truncate">{{ link.title }}</span>
        </span>
      </nav>
      <OnboardingCallout
        :position-class="'left-1/2 top-32'"
        arrow-direction="top"
        :arrow-offset="50"
        button-text="Next"
        :show-backdrop="true"
      >
        <p class="text-sm">
          <span class="font-semibold">This is the expense suite.</span> Add and view all your
          expenses.
        </p>
      </OnboardingCallout>
    </div>

    <!-- step three  -->
    <div v-if="step === 3 && startTour">
      <nav class="flex w-full border-y border-brand-200 absolute top-16 left-0 z-50">
        <span
          v-for="link in headerLinks"
          :key="link.title"
          :class="[
            'py-2 px-2 text-sm text-center border-r border-brand-200 last:border-0 flex items-center gap-0.5 justify-center',
            link.title === 'Reports'
              ? 'text-brand-500 bg-white flex-1'
              : 'text-brand-300 flex-1 bg-brand-100',
          ]"
        >
          <Icon :icon="link.icon" class="w-5 h-5 shrink-0" />
          <span class="truncate">{{ link.title }}</span>
        </span>
      </nav>
      <OnboardingCallout
        :position-class="'left-1/2 top-32'"
        arrow-direction="top"
        :arrow-offset="80"
        button-text="Next"
        :show-backdrop="true"
      >
        <p class="text-sm">
          <span class="font-semibold">This is the Reports suite.</span> view, download and share
          various insightful reports.
        </p>
      </OnboardingCallout>
    </div>

    <!-- step four  -->
    <div v-if="step === 4 && startTour">
      <div
        class="absolute bottom-0 left-0 z-50 w-full flex justify-between items-center gap-2 py-2 px-4 bg-white"
      >
        <div
          v-for="link in salesLinks.slice(0, 2)"
          :key="link.title"
          :class="[
            'flex flex-col items-center gap-0.5 cursor-pointer text-brand-300',
            link.title === 'Orders' ? 'text-brand-500' : '',
          ]"
        >
          <Icon :icon="link.icon" class="h-5 w-5" />
          <span class="text-xs">{{ link.title }}</span>
        </div>
        <!--  FAB -->
        <AppButton
          icon="mdi:plus"
          class="!rounded-2xl border-4 border-brand-200 !w-10 !h-10"
          small
        />
        <!--  -->
        <div
          v-for="link in salesLinks.slice(2)"
          :key="link.title"
          :class="['flex flex-col items-center space-y-1 cursor-pointer text-brand-300']"
        >
          <Icon :icon="link.icon" class="h-5 w-5" />
          <span class="text-xs">{{ link.title }}</span>
        </div>
      </div>

      <OnboardingCallout
        :position-class="'left-1/2 bottom-20'"
        arrow-direction="bottom"
        :arrow-offset="5"
        button-text="Next"
        :show-backdrop="true"
      >
        <p class="text-sm">
          <span class="font-semibold">This is the Orders Page.</span> Navigate between different
          tools or spaces of a suite.
        </p>
      </OnboardingCallout>
    </div>

    <!-- step five  -->
    <div v-if="step === 5 && startTour">
      <div
        class="absolute bottom-0 left-0 z-50 w-full flex justify-between items-center gap-2 py-2 px-4 bg-white"
      >
        <div
          v-for="link in salesLinks.slice(0, 2)"
          :key="link.title"
          :class="[
            'flex flex-col items-center gap-0.5 cursor-pointer text-brand-300',
            link.title === 'Inventory' ? 'text-brand-500' : '',
          ]"
        >
          <Icon :icon="link.icon" class="h-5 w-5" />
          <span class="text-xs">{{ link.title }}</span>
        </div>
        <!--  FAB -->
        <AppButton
          icon="mdi:plus"
          class="!rounded-2xl border-4 border-brand-200 !w-10 !h-10"
          small
        />
        <!--  -->
        <div
          v-for="link in salesLinks.slice(2)"
          :key="link.title"
          :class="['flex flex-col items-center space-y-1 cursor-pointer text-brand-300']"
        >
          <Icon :icon="link.icon" class="h-5 w-5" />
          <span class="text-xs">{{ link.title }}</span>
        </div>
      </div>

      <OnboardingCallout
        :position-class="'left-1/2 bottom-20'"
        arrow-direction="bottom"
        :arrow-offset="28"
        button-text="Next"
        :show-backdrop="true"
      >
        <p class="text-sm">
          <span class="font-semibold">This is the Inventory Page.</span> Add new details about your
          products (inventory) here.
        </p>
      </OnboardingCallout>
    </div>

    <!-- step six  -->
    <div v-if="step === 6 && startTour">
      <div
        class="absolute bottom-0 left-0 z-50 w-full flex justify-between items-center gap-2 py-2 px-4 bg-white"
      >
        <div
          v-for="link in salesLinks.slice(0, 2)"
          :key="link.title"
          :class="['flex flex-col items-center gap-0.5 cursor-pointer text-brand-300']"
        >
          <Icon :icon="link.icon" class="h-5 w-5" />
          <span class="text-xs">{{ link.title }}</span>
        </div>
        <!--  FAB -->
        <AppButton
          icon="mdi:plus"
          class="!rounded-2xl border-4 border-brand-200 !w-10 !h-10"
          small
        />
        <!--  -->
        <div
          v-for="link in salesLinks.slice(2)"
          :key="link.title"
          :class="[
            'flex flex-col items-center space-y-1 cursor-pointer text-brand-300',
            link.title === 'Customers' ? 'text-brand-500' : '',
          ]"
        >
          <Icon :icon="link.icon" class="h-5 w-5" />
          <span class="text-xs">{{ link.title }}</span>
        </div>
      </div>

      <OnboardingCallout
        :position-class="'left-1/2 bottom-20'"
        arrow-direction="bottom"
        :arrow-offset="72"
        button-text="Next"
        :show-backdrop="true"
      >
        <p class="text-sm">
          <span class="font-semibold">This is the Customers Page.</span> View your customers and
          their purchase history here.
        </p>
      </OnboardingCallout>
    </div>

    <!-- step seven  -->
    <div v-if="step === 7 && startTour">
      <div
        class="absolute bottom-0 left-0 z-50 w-full flex justify-between items-center gap-2 py-2 px-4 bg-white"
      >
        <div
          v-for="link in salesLinks.slice(0, 2)"
          :key="link.title"
          :class="['flex flex-col items-center gap-0.5 cursor-pointer text-brand-300']"
        >
          <Icon :icon="link.icon" class="h-5 w-5" />
          <span class="text-xs">{{ link.title }}</span>
        </div>
        <!--  FAB -->
        <AppButton
          icon="mdi:plus"
          class="!rounded-2xl border-4 border-brand-200 !w-10 !h-10"
          small
        />
        <!--  -->
        <div
          v-for="link in salesLinks.slice(2)"
          :key="link.title"
          :class="[
            'flex flex-col items-center space-y-1 cursor-pointer text-brand-300',
            link.title === 'PopUps' ? 'text-brand-500' : '',
          ]"
        >
          <Icon :icon="link.icon" class="h-5 w-5" />
          <span class="text-xs">{{ link.title }}</span>
        </div>
      </div>

      <OnboardingCallout
        :position-class="'left-1/2 bottom-20'"
        arrow-direction="bottom"
        :arrow-offset="95"
        button-text="Next"
        :show-backdrop="true"
      >
        <p class="text-sm">
          <span class="font-semibold">The PopUp Page.</span> Discover and prepare for pop-ups and
          physical events here.
        </p>
      </OnboardingCallout>
    </div>
  </div>
</template>
<script setup>
import { useOnboardingStore } from "../../stores/onboarding";
import AppButton from "~/components/common/app-button.vue";
import OnboardingCallout from "~/components/common/onboarding-callout.vue";
import { ref, computed, watch, onMounted } from "vue";
import { Icon } from "@iconify/vue";

const props = defineProps({
  startTour: {
    type: Boolean,
    default: false,
  },
});

onMounted(() => {
  if (props.startTour) {
    onboardingStore.openCallout();
  }
});

const step = ref(1);
const onboardingStore = useOnboardingStore();
const headerLinks = computed(() => [
  { title: "Sales", icon: "lets-icons:chart-alt-duotone-line", to: "/dashboard/sales/orders" },
  { title: "Expenses", icon: "solar:dollar-bold-duotone", to: "/dashboard/expenses" },
  // { title: "Production", icon: "solar:city-bold-duotone", to: "/dashboard/production" },
  { title: "Reports", icon: "lets-icons:paper-duotone", to: "/dashboard/reports" },
  // { title: "Growth", icon: "solar:bag-smile-bold-duotone", to: "/dashboard/growth" },
]);

const salesLinks = computed(() => [
  // { title: "Dashboard", icon: "duo-icons:building", to: "/dashboard/sales" },
  { title: "Orders", icon: "solar:bag-smile-bold-duotone", to: "/dashboard/sales/orders" },
  { title: "Inventory", icon: "solar:shop-bold-duotone", to: "/dashboard/sales/inventory" },
  { title: "Customers", icon: "duo-icons:user", to: "/dashboard/sales/customers" },
  { title: "PopUps", icon: "solar:calendar-bold-duotone", to: "/dashboard/sales/events" },
]);

watch(
  () => onboardingStore.calloutIsVisible,
  (isVisible) => {
    if (!isVisible && step.value < 7) {
      step.value++;
      onboardingStore.openCallout();
    } else if (!isVisible && step.value >= 7) {
      onboardingStore.toggleTakeATourComplete(false);
    }
  },
);
</script>
