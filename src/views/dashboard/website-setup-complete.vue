<template>
  <div class="flex justify-center">
    <div class="px-4 max-w-sm">
      <div class="flex justify-center links-center pt-5">
        <img src="../../assets/images/check-mark.gif" alt="check mark gif" class="w-52" />
      </div>

      <div class="mt-3 text-center">
        <h1 class="font-semibold text-2xl">Good work! Your website is ready to take orders.</h1>
      </div>

      <div class="bg-brand-600 w-full rounded-md p-3 mt-4">
        <p class="text-brand-300">Your website address (URL) is:</p>

        <div class="flex justify-between mt-2">
          <p class="text-white">shop.leyyow.com/{{ user?.store?.slug }}</p>
          <button
            class="ml-2 text-brand-500 hover:underline"
            @click="copyLink(`https://shop.leyyow.com/${user?.store?.slug}`)"
          >
            <CopyIcon />
          </button>
        </div>
      </div>

      <p class="mt-4">
        You can find it under the main menu
        <AppIcon name="HambergerMenu" class="inline-block" :size="28" /> when you tap on it.
      </p>

      <div class="absolute bottom-0 left-0 right-0 p-4">
        <div v-if="salesStore.totalProducts === 0" class="rounded-md bg-white p-3 mt-3">
          <Chip label="Note" variant="warning" />
          <p class="mt-2">
            You don’t have any products though so it’s not of any use just yet. click
            <AppButton
              icon="mdi:plus"
              class="!rounded-xl border-4 border-brand-200 !w-7 !h-7 !cursor-default hover:bg-brand-500 inline-block"
              icon-class="!h-4 !w-4"
              small
            />
            in the toolbar after you exit this screen then select Product to add products.
          </p>
        </div>

        <AppButton label="Okay" class="w-full mt-3" @click="continueSetup" />
      </div>
    </div>
  </div>
</template>
<script setup>
import AppIcon from "~/components/common/app-icon.vue";
import { useRouter } from "vue-router";
import { useOnboardingStore } from "~/stores/onboarding";
import { toast } from "vue3-toastify";
import { useAuthStore } from "~/stores/auth";
import CopyIcon from "~/assets/icons/copy-icon.vue";
import Chip from "~/components/common/chip.vue";
import AppButton from "~/components/common/app-button.vue";
import { useSalesStore } from "~/stores/sales";

const router = useRouter();
const onboardingStore = useOnboardingStore();
const salesStore = useSalesStore();
const { user } = useAuthStore();

const continueSetup = () => {
  if (!onboardingStore.storeIsLive) {
    onboardingStore.toggleStoreIsLive(true);
  } else if (salesStore.totalProducts === 0 || salesStore.totalCustomers === 0) {
    onboardingStore.toggleTakeATourComplete(true);
  }
  router.push("/dashboard/sales/orders");
};

const copyLink = (link) => {
  navigator.clipboard.writeText(link);
  toast.success("Link copied to clipboard!");
};
</script>
