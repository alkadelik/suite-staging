<script setup>
import { useRouter } from "vue-router";
import { Icon } from "@iconify/vue";

const router = useRouter();

const links = [
  {
    name: "End-of-Day report",
    action: () => {
      router.push({ name: "eod-report" });
    },
    icon: "ion:receipt-outline",
  },
  {
    name: "Monthly sales report",
    action: () => {
      router.push({ name: "monthly-report" });
    },
    icon: "ion:receipt-outline",
  },
  // {
  //   name: "Inventory report",
  //   action: () => {},
  //   icon: "ion:receipt-outline",
  //   subtext: "coming soon",
  // },
  // {
  //   name: "customer report",
  //   action: () => {},
  //   icon: "ion:receipt-outline",
  //   subtext: "coming soon",
  // },
];
</script>
<template>
  <div class="flex flex-col gap-4">
    <div v-for="(link, index) in links" :key="index">
      <div
        class="flex items-center gap-2 px-4 py-3 bg-brand-50 rounded-lg shadow-sm cursor-pointer hover:bg-brand-100 border border-brand-200"
        @click="link.action"
      >
        <div class="bg-white rounded-md p-2 border border-gray-200">
          <Icon :icon="link.icon" />
        </div>
        <div class="flex flex-col">
          <span class="text-sm font-normal">{{ link.name }}</span>
          <span v-if="link.subtext" class="text-xs text-gray-500">{{ link.subtext }}</span>
        </div>
      </div>
    </div>
  </div>
</template>
