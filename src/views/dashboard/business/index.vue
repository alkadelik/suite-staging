<script setup>
import { Icon } from "@iconify/vue";
import { useRouter } from "vue-router";
import StorefrontNotLiveBanner from "~/components/common/storefront-not-live-banner.vue";
import { useOnboardingStore } from "~/stores/onboarding";

const router = useRouter();
const onboardingStore = useOnboardingStore();

const businessOptions = [
  { label: "Basic Store Information", link: "/dashboard/business/info" },
  { label: "Website", link: "/dashboard/business/website" },
  // { label: "Shipping", link: "/dashboard/business/shipping" },
  { label: "Country & Currency", link: "/dashboard/business/operations" },
  // { label: "Staff & User Roles", link: "/dashboard/business/staff-roles" },
  { label: "Bank Account", link: "/dashboard/business/bank-account" },
  { label: "Delivery Options", link: "/dashboard/business/delivery-options" },
  { label: "KYC", link: "/dashboard/business/kyc" },
];
</script>

<template>
  <div>
    <StorefrontNotLiveBanner v-if="onboardingStore.storeIsLive === false" :closable="false" />
    <ul>
      <li
        v-for="opt in businessOptions"
        :key="opt.label"
        :class="[
          'px-4 py-3 text-sm cursor-pointer hover:bg-brand-500/10 hover:text-brand-500',
          'flex justify-between items-center font-medium rounded-md text-brand-400',
        ]"
        @click="router.push(opt.link)"
      >
        {{ opt.label }}
        <Icon icon="solar:alt-arrow-right-bold-duotone" class="h-5 w-5 text-brand-400" />
      </li>
    </ul>
  </div>
</template>
