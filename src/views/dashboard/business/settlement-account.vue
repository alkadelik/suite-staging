<script setup>
import { Icon } from "@iconify/vue";
import { ref } from "vue";
import AppButton from "~/components/common/app-button.vue";
import AppIcon from "~/components/common/app-icon.vue";
import LoadingIcon from "~/components/common/loading-icon.vue";
import AddSettlementAccountModal from "~/components/dashboard/business/add-settlement-account-modal.vue";
import DeleteBankAccountModal from "~/components/dashboard/business/delete-bank-account-modal.vue";
import EmptyData from "~/components/dashboard/empty-data.vue";
import { useGetUserBankAccounts } from "~/composables/api/business";

const showAdd = ref(false);
const showDelete = ref(false);

const { data: bankAccts = [], isPending, refetch } = useGetUserBankAccounts();
</script>

<template>
  <LoadingIcon v-if="isPending" />

  <div v-else>
    <EmptyData
      v-if="!bankAccts.length"
      variant="expense"
      title="No Settlement Account Added"
      subtitle="You have no settlement account added yet"
      action-label="Add Account"
      @action="showAdd = true"
    />

    <section v-else>
      <header class="flex justify-between gap-2 items-center mb-4">
        <h2 class="text-lg font-semibold mb-2">Account</h2>
        <AppButton variant="outlined" small @click="showAdd = true">
          <Icon icon="ph:pencil-line-duotone" class="h-5 w-5" />
          Change
        </AppButton>
      </header>

      <div
        v-for="(acct, a) in bankAccts"
        :key="a"
        class="bg-brand-50 border border-brand-200 p-4 rounded-lg mb-2"
      >
        <div class="flex justify-between mb-6">
          <h4 class="font-medium capitalize">{{ acct?.account_name }}</h4>
          <button type="button" @click="showDelete = true">
            <AppIcon name="Trash" class="text-error" :size="20" />
          </button>
        </div>
        <div class="flex justify-between text-sm truncate gap-4">
          <p class="text-brand-500 truncate">{{ acct?.bank_name }}</p>
          <p class="text-brand-400">{{ acct?.account_number }}</p>
        </div>
      </div>
    </section>

    <AddSettlementAccountModal v-model="showAdd" @refresh="refetch" />
    <DeleteBankAccountModal v-model="showDelete" :account="bankAccts?.[0]" @refresh="refetch" />
  </div>
</template>
