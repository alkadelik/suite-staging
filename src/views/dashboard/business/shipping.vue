<script setup>
import { ref } from "vue";
import ShipbubblePreferredCouriersOverlay from "~/components/dashboard/business/shipbubble-preferred-couriers-overlay.vue";
import { useGetShippingProfile, useUpdateShippingProfile } from "~/composables/api/auth";
import LoadingIcon from "~/components/common/loading-icon.vue";
import AppButton from "~/components/common/app-button.vue";
import { Icon } from "@iconify/vue";
import CourierMotorcycle from "~/assets/icons/courier-motorcycle.vue";
import EmptyData from "~/components/dashboard/empty-data.vue";

const showShipbubbleOverlay = ref(false);
const { mutate: updateShippingProfile, isPending: isUpdatingShippingProfile } =
  useUpdateShippingProfile();
const { data: shippingProfileData, isPending: isGettingShippingProfileData } =
  useGetShippingProfile();

const courierOptions = ref(
  shippingProfileData.value?.preferred_couriers
    ? [...shippingProfileData.value.preferred_couriers]
    : [],
);

const handleCouriersSubmit = () => {
  const payload = {
    preferred_courier_ids: courierOptions.value,
  };
  updateShippingProfile(payload, {
    onSuccess: () => {
      showShipbubbleOverlay.value = false;
    },
  });
};
</script>

<template>
  <div>
    <div
      class="text-xs bg-error/10 border-y border-error text-black p-2 text-center flex items-center justify-center gap-2 mb-4"
    >
      <p>Provided by</p>
      <img
        src="../../../assets/images/shipbubble-logo.png"
        alt="Shipbubble"
        class="h-5 inline-block align-middle ml-1"
      />
    </div>
    <LoadingIcon v-if="isGettingShippingProfileData" />

    <div v-else class="px-2.5 py-4 sm:p-4">
      <header class="flex justify-between gap-2 items-center mb-2">
        <h2 class="text-lg font-semibold mb-2">Preferred Couriers</h2>
        <AppButton variant="outlined" small @click="showShipbubbleOverlay = true">
          <Icon icon="ph:pencil-line-duotone" class="h-5 w-5" />
          Edit
        </AppButton>
      </header>

      <EmptyData
        v-if="!shippingProfileData?.preferred_couriers?.length"
        title="No Couriers Found"
      />
      <div class="flex flex-col gap-2">
        <div
          v-for="option in shippingProfileData?.preferred_couriers"
          :key="option.id"
          class="bg-white p-3 rounded-md flex items-center shadow-sm"
        >
          <img
            :src="option.pin_image"
            alt="courier logo"
            class="w-10 border border-gray-200 rounded-md"
          />

          <div class="flex-1 flex flex-col justify-between ms-2">
            <p class="text-xs font-bold text-black">{{ option.name }}</p>
            <div class="flex text-[#838383] items-center relative">
              <Icon icon="mdi:star-outline" class="relative bottom-0.5" />
              <p class="text-[10px] ms-0.5">4.3</p>
              <p class="text-[10px] ms-1">(100 reviews)</p>
              <CourierMotorcycle class="ms-3" />
              <p class="text-[10px] ms-1.5">Good</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- overlays -->
    <ShipbubblePreferredCouriersOverlay
      v-if="showShipbubbleOverlay"
      v-model:courier-options="courierOptions"
      :loading="isUpdatingShippingProfile"
      @close="showShipbubbleOverlay = false"
      @submit-couriers="handleCouriersSubmit"
    />
  </div>
</template>
