<script setup>
import { Icon } from "@iconify/vue";
import { useRouter } from "vue-router";
import { toast } from "vue3-toastify";
import AppButton from "~/components/common/app-button.vue";
import gridPng from "~/assets/images/grid.png";
import { computed } from "vue";
import { useGetPopupEventQrCode } from "~/composables/api/events";
import LoadingIcon from "~/components/common/loading-icon.vue";
import { useAuthStore } from "~/stores/auth";

const props = defineProps({
  event: { type: Object, default: () => ({}) },
});
const router = useRouter();
const { user } = useAuthStore();

const eventUrl = computed(
  () =>
    `popcart.leyyow.com/${user?.store?.slug}/events/${props?.event?.event_slug}/${props?.event?.id}`,
);

const onCopy = () => {
  navigator.clipboard
    .writeText("https://" + eventUrl.value)
    .then(() => toast.success("Copied to clipboard!"))
    .catch(() => toast.error("Failed to copy."));
};

const { data: evtQrCode, isPending } = useGetPopupEventQrCode(props.event?.id);
</script>

<template>
  <div
    class="fixed z-50 top-0 left-0 w-full h-screen bg-brand-600 flex flex-col justify-center bg-cover"
    :style="{ backgroundImage: `url(${gridPng})` }"
  >
    <div class="p-4 text-brand-100 space-y-4">
      <h2 class="text-center text-2xl font-bold">PopUp Successfully Created</h2>
      <div class="bg-brand-400 rounded-lg py-3 px-3.5">
        <h4 class="text-sm text-brand-300">Storefront link:</h4>
        <div class="flex justify-between gap-2 text-sm font-medium">
          <p class="truncate">{{ eventUrl }}</p>
          <button type="button" @click="onCopy">
            <Icon icon="solar:copy-bold-duotone" class="h-6 w-6 text-white" />
          </button>
        </div>
      </div>

      <div class="flex flex-col items-center text-center">
        <LoadingIcon v-if="isPending" />
        <img v-else class="h-56 w-56 rounded-lg bg-white mb-1" :src="evtQrCode" />
        <p class="text-sm">Shoppers can scan the code to visit your store during the event.</p>
      </div>

      <div class="grid grid-cols-2 gap-1">
        <AppButton
          label="Download QR code"
          variant="outlined"
          class="!text-white !bg-transparent !px-3"
        />
        <AppButton
          label="View PopUp"
          @click="router.push(`/dashboard/sales/events/${event?.id}?ref=${event?.event_ref}`)"
        />
      </div>
    </div>
  </div>
</template>
