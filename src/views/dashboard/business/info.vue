<script setup>
import { Icon } from "@iconify/vue";
import { computed, ref } from "vue";
import AppButton from "~/components/common/app-button.vue";
import LoadingIcon from "~/components/common/loading-icon.vue";
import EditStoreInfoModal from "~/components/dashboard/business/edit-store-info-modal.vue";
import { useGetStoreDetails } from "~/composables/api/business";
import { INDUSTRY_OPTIONS } from "~/constants/business";
import { useAuthStore } from "~/stores/auth";

const showEdit = ref(false);

const { user } = useAuthStore();
const { data: details, isPending, isFetching, refetch } = useGetStoreDetails(user?.store?.id);

const storeDetails = computed(() => {
  const industry = INDUSTRY_OPTIONS.value.find((x) => x.value == details.value?.industry);
  return [
    {
      icon: "solar:tag-bold-duotone",
      label: "Store Type",
      value: industry?.label || "Unknown",
    },
    { icon: "solar:letter-bold-duotone", label: "Email", value: details.value?.email },
    { icon: "solar:letter-opened-bold-duotone", label: "Support Email", value: "" },
    { icon: "solar:phone-bold-duotone", label: "Phone Number", value: details.value?.phone1 },
    {
      icon: "lets-icons:insta-duotone",
      label: "Instagram Handle",
      value: details.value?.instagram,
    },
    { icon: "solar:map-point-bold-duotone", label: "Store Address", value: details.value?.address },
    {
      icon: "solar:map-point-bold-duotone",
      label: "Pickup Address",
      value: details.value?.pickup_location,
    },
  ];
});
</script>

<template>
  <LoadingIcon v-if="isPending || isFetching" />

  <div v-else>
    <header class="flex justify-between gap-2 items-center mb-2">
      <h2 class="text-lg font-semibold mb-2">Store Details</h2>
      <AppButton variant="outlined" small @click="showEdit = true">
        <Icon icon="ph:pencil-line-duotone" class="h-5 w-5" />
        Edit
      </AppButton>
    </header>

    <div class="flex items-center gap-2 py-2 px-2">
      <img
        v-if="details?.logo"
        :src="details?.logo"
        class="h-16 w-16 rounded-md bg-brand-50 border border-brand-200 object-cover"
      />
      <span
        v-else
        class="h-14 w-14 rounded-md bg-brand-50 border border-brand-200 flex items-center justify-center"
      >
        <Icon icon="solar:gallery-send-bold-duotone" class="text-brand-500 h-8 w-8" />
      </span>
      <div class="text-base truncate font-medium">
        {{ details?.store_name }}
      </div>
    </div>

    <hr class="border-brand-200 my-3" />

    <h2 class="text-base font-semibold mb-2">Other Details</h2>

    <div class="space-y-1 text-sm">
      <div v-for="(item, v) in storeDetails" :key="v" class="flex justify-between gap-1 py-3">
        <div class="inline-flex gap-2 items-center text-brand-400">
          <Icon :icon="item.icon" class="h-5 w-5 text-brand-300" />
          <p>{{ item.label }}</p>
        </div>
        <span class="text-right font-medium">{{ item.value || "---" }}</span>
      </div>
    </div>

    <!--  -->
    <EditStoreInfoModal v-model="showEdit" :store="details" @refresh="refetch" />
  </div>
</template>
