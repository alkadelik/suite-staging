<template>
  <div class="flex justify-center">
    <div class="px-4 max-w-sm">
      <div class="flex justify-center links-center">
        <img src="../../assets/images/check-mark.gif" alt="check mark gif" class="w-52" />
      </div>

      <div class="mt-3 text-center">
        <h1 class="font-semibold text-2xl">Nice! Your store has been created.</h1>
        <p class="text-brand-300 mt-2">
          Complete your onboarding within 48 hours to get Leyyow free for 30 days.
        </p>
      </div>

      <div class="mt-3">
        <p class="font-semibold mb-2">What would you like to start with?</p>

        <div
          v-for="(link, idx) in links"
          :key="link.id"
          class="border border-brand-200 flex p-4 cursor-pointer justify-between"
          :class="{
            'rounded-t-lg': idx === 0,
            'rounded-b-lg': idx === links.length - 1,
            'border-t-0': idx !== 0,
          }"
          @click="link.action"
        >
          <div class="flex gap-3 items-center">
            <div class="border rounded-md flex justify-center items-center p-1">
              <component
                :is="link.icon?.includes(':') ? Icon : AppIcon"
                v-if="link.icon"
                :icon="link.icon"
                :name="link.icon"
                :size="20"
                class="text-brand-300 h-5 w-5 group-hover:text-brand-500"
              />
            </div>
            <p class="text-brand-400">{{ link.title }}</p>
          </div>

          <div class="flex justify-center items-center">
            <AppIcon name="ArrowRight" class="text-brand-500" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup>
import { ref } from "vue";
import AppIcon from "~/components/common/app-icon.vue";
import { Icon } from "@iconify/vue";
import { useRouter } from "vue-router";
import { useOnboardingStore } from "~/stores/onboarding";

const router = useRouter();
const onboardingStore = useOnboardingStore();

const links = ref([
  {
    id: 1,
    icon: "solar:shop-bold-duotone",
    action: () => {
      router.push("/dashboard/setup-website");
    },
    title: "Setup your website",
  },
  {
    id: 2,
    icon: "BagHappy",
    action: () => {
      router.push("/dashboard/sales/orders");
      onboardingStore.toggleCreateFirstOrder(true);
    },
    title: "Record Your first order",
  },
  {
    id: 3,
    icon: "User",
    action: () => {
      router.push("/dashboard/sales/orders");
      onboardingStore.toggleTakeATour(true);
    },
    title: "Take a tour",
  },
]);
</script>
