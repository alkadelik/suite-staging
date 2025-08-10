<script setup>
import { ref, watch, computed, reactive } from "vue";
import NetSales from "~/components/dashboard/report/net-sales.vue";
import SalesDetails from "~/components/dashboard/report/sales-details.vue";
import { toTableArray } from "~/utilities/arrayToTableData";
import ReportTable from "../../../components/dashboard/report/report-table.vue";
import LoadingIcon from "~/components/common/loading-icon.vue";
import { useGetEndOfDayReport } from "~/composables/api/report";

const date = ref(new Date().toISOString().split("T")[0]);

const payload = reactive({
  dd: new Date(date.value).getDate().toString(),
  mm: (new Date(date.value).getMonth() + 1).toString(),
  yy: (new Date(date.value).getFullYear() % 100).toString(),
});
//   summary: {
//     net: 546000,
//     gross: 60000,
//     refunds: 0,
//     discount: 0,
//     shipping: 0,
//   },
//   payments: [
//     { type: "cash", count: 6, amount: 40000 },
//     { type: "pos", count: 3, amount: 40000 },
//     { type: "transfer", count: 9, amount: 40000 },
//     { type: "other", count: 0, amount: 0 },
//   ],
//   shipping: [
//     { type: "DHL", count: 4, amount: 24000 },
//     { type: "Gokada", count: 4, amount: 24000 },
//   ],
//   orders: [
//     { ref: 1234567890, customer: "Mrs. A", amount: 13000 },
//     { ref: 1234567899, customer: "Mrs. B", amount: 14000 },
//     { ref: 1234567823, customer: "Mrs. C", amount: 15000 },
//   ],
//   products: [
//     { name: "Derby shoes", count: 4, amount: 34000 },
//     { name: "Derby shirts", count: 5, amount: 35000 },
//     { name: "Derby pants", count: 6, amount: 37000 },
//   ],
//   fulfillment: {
//     pick_up: 12,
//     delivery: 31,
//   },
// });

const { data: res, isLoading, refetch } = useGetEndOfDayReport(payload);

const sales = computed(() => {
  if (!res.value?.summary) return [];
  return [
    {
      name: "Net Revenue",
      amount: res.value?.summary.net,
      legendColor: "bg-brand-500",
    },
    {
      name: "Gross Revenue",
      amount: res.value?.summary.gross,
      legendColor: "bg-brand-400",
    },
    {
      name: "Refunds",
      amount: res.value?.summary.refunds,
      legendColor: "bg-brand-300",
    },
    {
      name: "Discounts",
      amount: res.value?.summary.discount,
      legendColor: "bg-brand-200",
    },
    {
      name: "Shipping",
      amount: res.value?.summary.shipping,
      legendColor: "bg-gray-200",
    },
  ];
});

const details = computed(() => [
  {
    title: "Payments details",
    data: res.value?.payments,
  },
  {
    title: "Courier company details",
    data: res.value?.shipping,
  },
]);
const ordersTableData = computed(() => toTableArray(res.value?.orders || []));
const productsTableData = computed(() => toTableArray(res.value?.products || []));

watch(date, (newDate) => {
  payload.dd = new Date(newDate).getDate().toString();
  payload.mm = (new Date(newDate).getMonth() + 1).toString();
  payload.yy = (new Date(newDate).getFullYear() % 100).toString();
  refetch();
});
</script>

<template>
  <LoadingIcon v-if="isLoading" />
  <div v-else>
    <div class="w-full flex justify-end">
      <input
        v-model="date"
        type="date"
        class="border border-gray-300 rounded-md px-2"
        :max="new Date().toISOString().split('T')[0]"
      />
    </div>

    <div class="text-center mt-4">
      <h2 class="text-xl font-semibold">End-of-Day Report</h2>
      <p>{{ new Date(date).toDateString() }}</p>
    </div>

    <div class="mt-4">
      <NetSales :sales="sales" />
    </div>

    <div class="mt-4">
      <SalesDetails v-for="(detail, index) in details" :key="index" :detail="detail" />
    </div>

    <div v-if="ordersTableData?.length" class="mt-4">
      <h4 class="font-semibold mb-1.5">Orders</h4>
      <ReportTable :table-data="ordersTableData" :show-total="true" />
    </div>

    <div v-if="productsTableData?.length" class="mt-4">
      <h4 class="font-semibold mb-1.5">Products Sold</h4>
      <ReportTable :table-data="productsTableData" :show-total="true" />
    </div>
  </div>
</template>
