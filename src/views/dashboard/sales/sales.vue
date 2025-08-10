<script setup>
import { Icon } from "@iconify/vue";
import { computed } from "vue";
import { useRouter } from "vue-router";
import AppButton from "~/components/common/app-button.vue";
import EmptyData from "~/components/dashboard/empty-data.vue";
import { useExpenseStore } from "~/stores/expense";
import { useSalesStore } from "~/stores/sales";

const router = useRouter();
const expenseStore = useExpenseStore();
const salesStore = useSalesStore();

const todoList = [
  {
    title: "Add Product",
    icon: "fluent:clipboard-note-16-regular",
    action: () => router.push("/dashboard/sales/inventory/create"),
  },
  {
    title: "Add Order",
    icon: "icon-park-solid:shopping-bag",
    action: () => router.push("/dashboard/sales/orders/new"),
  },
  {
    title: "Add Customer",
    icon: "duo-icons:user",
    action: () => salesStore.setCustomerModal(true),
  },
  {
    title: "Add expense",
    icon: "fluent:reciept-24-filled",
    action: () => expenseStore.setExpenseModal(true),
  },
];

const hasSalesOrExpense = computed(() => {
  const sales =
    salesStore.latestOrder.id || salesStore.latestProduct.id || salesStore.latestCustomer.id;
  const expense = expenseStore.latest.id;
  return !!sales || !!expense;
});
</script>

<template>
  <div v-if="hasSalesOrExpense" class="text-center py-20 px-8">
    <h2 class="font-bold text-3xl">Coming Soon</h2>
  </div>
  <div v-else>
    <EmptyData class="py-0" title="" />

    <div>
      <h4 class="font-medium text-base mb-2">What would you like to start with?</h4>
      <ul class="border border-brand-200 rounded-2xl">
        <li
          v-for="(todo, v) in todoList"
          :key="v"
          class="flex gap-2 py-3 px-3 border-b border-brand-200 last:border-0"
        >
          <div class="flex items-center gap-2 flex-1">
            <span class="border border-brand-200 rounded-lg p-2 bg-white">
              <Icon :icon="todo.icon" class="text-lg text-brand-300" />
            </span>
            <p class="text-sm text-brand-400">{{ todo.title }}</p>
          </div>
          <AppButton small variant="tonal" @click="todo.action">
            <Icon icon="basil:add-solid" class="h-4 w-4" />
            Add
          </AppButton>
        </li>
      </ul>
    </div>
  </div>
</template>
