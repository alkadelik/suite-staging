<script setup>
import { ref, watch, computed, reactive } from "vue";
import NetSales from "~/components/dashboard/report/net-sales.vue";
import { toTableArray } from "~/utilities/arrayToTableData";
import ReportTable from "../../../components/dashboard/report/report-table.vue";
import BarChart from "~/components/dashboard/report/bar-chart.vue";
import { useGetMonthlyReport } from "~/composables/api/report";
import LoadingIcon from "~/components/common/loading-icon.vue";
import { formatNaira } from "~/utilities/formatNaira";

const date = ref(new Date().toISOString().slice(0, 7));
const activeGraph = ref("orders_count");
const payload = reactive({
  mm: (new Date(date.value).getMonth() + 1).toString(),
  yy: (new Date(date.value).getFullYear() % 100).toString(),
});
const { data: res, isLoading, refetch } = useGetMonthlyReport(payload);

const dateInfo = computed(() => {
  const localDate = new Date(`${date.value}-01T00:00:00`);
  const year = localDate.getFullYear();
  const month = localDate.toLocaleString("en-US", { month: "long" });
  const daysInMonth = new Date(year, localDate.getMonth() + 1, 0).getDate();
  return { year, month, daysInMonth };
});
//   summary: {
//     net: 546000,
//     gross: 60000,
//     refunds: 30000,
//     discount: 10000,
//     shipping: 40000,
//   },
//   graph: {
//     orders_count: {
//       1: 12,
//       2: 24,
//       3: 10,
//       4: 2,
//       5: 1, // there may or may not be 5. Weeks in a month
//     },
//     avg_order_value: {
//       1: 22000,
//       2: 24000,
//       3: 11000,
//       4: 2000,
//       5: 2000, // there may or may not be 5. Weeks in a month
//     },
//     active_customers: {
//       1: 7,
//       2: 4,
//       3: 11,
//       4: 3,
//       5: 1, // there may or may not be 5. Weeks in a month
//     },
//     unique_products: {
//       1: 9,
//       2: 12,
//       3: 9,
//       4: 1,
//       5: 1, // there may or may not be 5. Weeks in a month
//     },
//     items_count: {
//       1: 16,
//       2: 20,
//       3: 22,
//       4: 1,
//       5: 2, // there may or may not be 5. Weeks in a month
//     },
//   },
//   products: [
//     { name: "Derby Shoes", count: 6, percent: 34, amount: 40000 },
//     { name: "Derby Shoes", count: 6, percent: 34, amount: 40000 },
//     { name: "Derby Shoes", count: 6, percent: 34, amount: 40000 },
//     { name: "Derby Shoes", count: 6, percent: 34, amount: 40000 },
//   ],
//   customers: [
//     { name: "Mrs. A", orders: 3, percent: 24, amount: 24000 },
//     { name: "Mrs. A", orders: 3, percent: 24, amount: 24000 },
//     { name: "Mrs. A", orders: 3, percent: 24, amount: 24000 },
//     { name: "Mrs. A", orders: 3, percent: 24, amount: 24000 },
//   ],
//   fulfilment: [
//     { mode: "Delivered", count: 4, item_count: 6, value: 34000 },
//     { mode: "Pick up", count: 12, item_count: 36, value: 134000 },
//   ],
//   courier: [
//     { name: "DHL", count: 7, percent: 20, amount: 48000 },
//     { name: "Gokada", count: 17, percent: 44, amount: 148000 },
//   ],
//   channel: [
//     { name: "instagram", count: 7, percent: 20, amount: 48000 },
//     { name: "shop", count: 17, percent: 44, amount: 148000 },
//   ],
//   payment_mode: [
//     { name: "cash", count: 7, percent: 13, amount: 48000 },
//     { name: "pos", count: 17, percent: 30, amount: 148000 },
//     { name: "transfer", count: 17, percent: 57, amount: 148000 },
//     { name: "other", count: 0, percent: 0, amount: 0 },
//   ],
//   message: {
//     status: "success", // or failed
//     text: "Successful", // or other text
//   },
// });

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

const productSalesTableData = computed(() =>
  toTableArray(res.value?.products || [], {
    headers: ["Product", "Qty", "% of Sales", "Sales"],
    keyMap: ["name", "count", "percent", "amount"],
  }),
);

const customerActivityTableData = computed(() =>
  toTableArray(res.value?.customers || [], {
    headers: ["Name", "No of orders", "% of Sales", "Amount spent"],
    keyMap: ["name", "orders", "percent", "amount"],
  }),
);

const fulfilmentModesTableData = computed(() =>
  toTableArray(res.value?.fulfilment || [], {
    headers: ["Mode", "No of orders", "No of items", "Value"],
    keyMap: ["mode", "count", "item_count", "value"],
  }),
);

const courierCompaniesTableData = computed(() =>
  toTableArray(res.value?.courier || [], {
    headers: ["Company", "Order count", "% of orders", "Average fee"],
    keyMap: ["name", "count", "percent", "amount"],
  }),
);

const salesChannelsTableData = computed(() =>
  toTableArray(res.value?.channel || [], {
    headers: ["Channel", "No of Orders", "% of sales", "Revenue"],
    keyMap: ["name", "count", "percent", "amount"],
  }),
);

const paymentModeTableData = computed(() =>
  toTableArray(res.value?.payment_mode || [], {
    headers: ["Channel", "No of orders", "% of collected", "Amount"],
    keyMap: ["name", "count", "percent", "amount"],
  }),
);

const productsSummary = computed(() => {
  const products = res.value?.products || [];
  const net = res.value?.summary?.net || 1;
  const totalItems = products.reduce((acc, p) => acc + (p.count || 0), 0);
  const uniqueProducts = products.length;
  const topThree = [...products].sort((a, b) => (b.amount || 0) - (a.amount || 0)).slice(0, 3);
  const topThreeNames = topThree.map((p) => p.name);
  const topThreeSales = topThree.reduce((acc, p) => acc + (p.amount || 0), 0);
  const contribution = ((topThreeSales / net) * 100).toFixed(1);
  return { totalItems, uniqueProducts, topThreeNames, contribution };
});

const ordersSummary = computed(() => {
  const orderCounts = Object.values(res.value?.graph?.orders_count || {});
  const itemCounts = Object.values(res.value?.graph?.items_count || {});
  const net = res.value?.summary?.net || 0;

  const totalOrders = orderCounts.reduce((a, b) => a + b, 0);
  const totalItems = itemCounts.reduce((a, b) => a + b, 0);
  const avgItems = totalOrders ? (totalItems / totalOrders).toFixed(1) : 0;
  const avgOrderValue = totalOrders ? Math.round(net / totalOrders) : 0;

  const weeks = Object.entries(res.value?.graph?.orders_count || {});
  const busiest = weeks.reduce(
    (acc, [week, count]) => (count > acc.count ? { week, count } : acc),
    { week: "-", count: 0 },
  );
  const busiestPercent = totalOrders ? Math.round((busiest.count / totalOrders) * 100) : 0;

  return {
    totalOrders,
    avgItems,
    avgOrderValue,
    busiestWeek: busiest.week,
    busiestOrders: busiest.count,
    busiestPercent,
  };
});

const customerSummary = computed(() => {
  const customers = res.value?.customers || [];
  const gross = res.value?.summary?.gross || 1;
  const net = res.value?.summary?.net || 1;

  const customerCount = customers.length;
  const avgSpend = customerCount ? Math.round(gross / customerCount) : 0;
  const topThree = [...customers].sort((a, b) => (b.amount || 0) - (a.amount || 0)).slice(0, 3);
  const topThreeNames = topThree.map((c) => c.name);
  const totalTopThreeAmount = topThree.reduce((sum, c) => sum + (c.amount || 0), 0);
  const contributionPercent = Math.round((totalTopThreeAmount / net) * 100);

  return {
    customerCount,
    avgSpend,
    topThreeNames,
    totalTopThreeAmount,
    contributionPercent,
  };
});

watch(date, () => {
  payload.mm = (new Date(date.value).getMonth() + 1).toString();
  payload.yy = (new Date(date.value).getFullYear() % 100).toString();
  refetch();
});
</script>

<template>
  <div>
    <LoadingIcon v-if="isLoading" />
    <div v-else>
      <div class="w-full flex justify-end">
        <input
          v-model="date"
          type="month"
          class="border border-gray-300 rounded-md px-2"
          :max="new Date().toISOString().slice(0, 7)"
        />
      </div>

      <div class="mt-4">
        <div>
          <h2 class="text-xl font-semibold">1. Summary</h2>
          <p>
            Sales report for the period of
            {{ dateInfo.month }} 1 - {{ dateInfo.daysInMonth }}, {{ dateInfo.year }}
          </p>
        </div>
        <div class="mt-3">
          <NetSales :sales="sales" />
        </div>

        <p class="font-semibold mt-4">Sales in period(excludes shipping)</p>
        <div class="bg-brand-50 rounded-lg shadow-sm border border-brand-200 p-3 mt-2">
          <div class="flex justify-between items-center mb-3 px-4">
            <p class="font-semibold text-sm">{{ dateInfo.month }} 1 - {{ dateInfo.daysInMonth }}</p>

            <select
              id="graphItem"
              v-model="activeGraph"
              name="graphItem"
              class="text-xs py-1 rounded-md"
            >
              <option value="orders_count">Order Count</option>
              <option value="avg_order_value">Average Order Value</option>
              <option value="active_customers">Active Customers</option>
              <option value="unique_products">Unique Products Sold</option>
              <option value="items_count">Items Sold</option>
            </select>
          </div>
          <div class="mt-2 h-56">
            <BarChart
              :data="res.graph[activeGraph]"
              :no-of-days="dateInfo.daysInMonth"
              :is-amount="activeGraph === 'avg_order_value' ? true : false"
            />
          </div>
        </div>
      </div>

      <p class="font-semibold underline mt-4">Sales by order numbers</p>
      <p>
        You earned a total of {{ ordersSummary.totalOrders }} order{{
          ordersSummary.totalOrders === 1 ? "" : "s"
        }}
        this month with an average of {{ ordersSummary.avgItems }} item{{
          ordersSummary.avgItems == 1 ? "" : "s"
        }}
        per order, and an average order value of
        {{ formatNaira(ordersSummary.avgOrderValue, true) }}. Week
        {{ ordersSummary.busiestWeek }} was your busiest with
        {{ ordersSummary.busiestOrders }} order{{ ordersSummary.busiestOrders === 1 ? "" : "s" }},
        accounting for {{ ordersSummary.busiestPercent }}% of your sales.
      </p>

      <div class="mt-6">
        <h2 class="text-xl font-semibold">2. Sales Breakdown</h2>
        <p class="font-semibold underline mt-2">Sales by products sold</p>
        <p>
          You sold a total of {{ productsSummary.totalItems }} item{{
            productsSummary.totalItems === 1 ? "" : "s"
          }}
          this month, consisting of {{ productsSummary.uniqueProducts }} product{{
            productsSummary.uniqueProducts === 1 ? "" : "s"
          }}. Your three best sellers were {{ productsSummary.topThreeNames.join(", ") }},
          contributing {{ productsSummary.contribution }}% of your sales.
        </p>

        <div class="mt-3">
          <p class="font-semibold text-sm">Products' sales performance</p>
          <p class="text-sm">
            {{ dateInfo.month }} 1 - {{ dateInfo.daysInMonth }}, {{ dateInfo.year }}
          </p>
          <div class="mt-2">
            <ReportTable :table-data="productSalesTableData" />
          </div>
        </div>

        <p class="font-semibold underline mt-4">Sales by customer activity</p>
        <p>
          You were patronised by {{ customerSummary.customerCount }} customer{{
            customerSummary.customerCount === 1 ? "" : "s"
          }}
          this month. They spent an average of
          {{ formatNaira(customerSummary.avgSpend, true) }} each, but your top three were
          {{ customerSummary.topThreeNames.join(", ") }} who purchased a combined
          {{ formatNaira(customerSummary.totalTopThreeAmount, true) }} worth of goods, making up
          {{ customerSummary.contributionPercent }}% of sales.
        </p>

        <div class="mt-3">
          <p class="font-semibold text-sm">Breakdown of customer activity</p>
          <div class="mt-2">
            <ReportTable :table-data="customerActivityTableData" />
          </div>
        </div>
      </div>

      <div class="mt-6">
        <h2 class="text-xl font-semibold">3. Sales Analysis</h2>
        <p class="font-semibold underline mt-8">Order fulfilment</p>
        <div class="mt-3">
          <p class="font-semibold text-sm">
            Fulfilment modes from {{ dateInfo.month }} 1 - {{ dateInfo.daysInMonth }},
            {{ dateInfo.year }}
          </p>
          <div class="mt-2">
            <ReportTable :table-data="fulfilmentModesTableData" />
          </div>
        </div>

        <div class="mt-4">
          <p class="font-semibold text-sm">Courier companies used for fulfilment.</p>
          <div class="mt-2">
            <ReportTable :table-data="courierCompaniesTableData" />
          </div>
        </div>

        <p class="font-semibold underline mt-8">Sales channels</p>
        <div class="mt-3">
          <p class="font-semibold text-sm">Breakdown of sales channels.</p>
          <div class="mt-2">
            <ReportTable :table-data="salesChannelsTableData" />
          </div>
        </div>

        <p class="font-semibold underline mt-8">Payment mode</p>
        <div class="mt-3">
          <p class="font-semibold text-sm">Payment modes.</p>
          <div class="mt-2">
            <ReportTable :table-data="paymentModeTableData" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
