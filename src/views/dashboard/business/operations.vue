<script setup>
import { Icon } from "@iconify/vue";
import { ref } from "vue";
import AppButton from "~/components/common/app-button.vue";
import LoadingIcon from "~/components/common/loading-icon.vue";
import AddOperationDetailModal from "~/components/dashboard/business/add-operation-detail-modal.vue";
import EmptyData from "~/components/dashboard/empty-data.vue";
import { useGetStoreDetails } from "~/composables/api/business";
import { useAuthStore } from "~/stores/auth";
// import { formatNaira } from "~/utilities/formatNaira";

const showAdd = ref(false);
const { user } = useAuthStore();
const { data: details, isPending, isFetching, refetch } = useGetStoreDetails(user?.store?.id);
</script>

<template>
  <LoadingIcon v-if="isPending || isFetching" />

  <div v-else>
    <EmptyData
      v-if="!details?.country && !details?.currency"
      variant="expense"
      title="No operations added"
      subtitle="You have no operations detail yet"
      action-label="Add Operation Detail"
      @action="showAdd = true"
    />

    <section v-else>
      <header class="flex justify-between gap-2 items-center mb-3">
        <h2 class="text-base font-semibold mb-2">Operation Details</h2>
        <AppButton variant="outlined" small @click="showAdd = true">
          <Icon icon="ph:pencil-line-duotone" class="h-5 w-5" />
          Edit
        </AppButton>
      </header>

      <div class="space-y-2 text-sm">
        <div class="flex justify-between gap-1">
          <div class="inline-flex gap-2 items-center text-brand-400">
            <Icon icon="solar:flag-2-bold-duotone" class="h-5 w-5 text-brand-300" />
            <p>Country</p>
          </div>
          <span class="text-right">{{ details?.country || "--" }}</span>
        </div>
        <div class="flex justify-between gap-1 py-3">
          <div class="inline-flex gap-2 items-center text-brand-400">
            <Icon icon="solar:wallet-money-bold-duotone" class="h-5 w-5 text-brand-300" />
            <p>Currency</p>
          </div>
          <span class="text-right"> {{ details?.currency || "--" }} </span>
        </div>
      </div>

      <hr class="border-brand-200 my-3" />

      <!-- <h2 class="text-base font-semibold mb-2">Shipping Prices</h2>

      <div class="space-y-1 text-sm">
        <template v-if="Array.isArray(details?.shipping_prices) && details.shipping_prices.length">
          <div
            v-for="(item, v) in details.shipping_prices"
            :key="v"
            class="flex justify-between gap-1 py-2"
          >
            <div class="inline-flex gap-2 items-center text-brand-400">
              <Icon icon="solar:map-point-bold-duotone" class="h-5 w-5 text-brand-300" />
              <p>{{ item.area }}</p>
            </div>
            <span class="text-right">{{ formatNaira(item.amount) }}</span>
          </div>
        </template>
        <p v-else>No shipping information provided</p>
      </div> -->
    </section>

    <AddOperationDetailModal v-model="showAdd" :store="details" @refresh="refetch" />
  </div>
</template>
