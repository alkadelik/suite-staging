<template>
  <div class="max-w-full overflow-x-auto rounded-xl border border-brand-100">
    <table class="table-auto min-w-full border-collapse text-xs">
      <thead class="bg-white">
        <tr>
          <th
            v-for="(header, index) in headers"
            :key="index"
            class="border border-gray-300 px-3 py-2 text-left"
          >
            {{ header }}
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(row, rowIndex) in rows" :key="rowIndex">
          <td
            v-for="(cell, cellIndex) in row"
            :key="cellIndex"
            class="border border-gray-300 px-3 py-2"
          >
            {{ cellIndex === headers.length - 1 ? formatNaira(cell) : cell }}
          </td>
        </tr>

        <!-- Grand total row -->
        <tr v-if="showTotal" class="bg-brand-100 font-semibold">
          <td :colspan="headers.length - 1" class="border border-gray-300 px-3 py-2 text-left">
            Grand Total
          </td>
          <td class="border border-gray-300 px-3 py-2">
            {{ formatNaira(grandTotal) }}
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup>
import { computed } from "vue";
import { formatNaira } from "~/utilities/formatNaira";

const props = defineProps({
  tableData: {
    type: Array,
    required: true,
  },
  showTotal: {
    type: Boolean,
    required: false,
    default: false,
  },
});

const headers = computed(() => props.tableData[0] || []);
const rows = computed(() => props.tableData.slice(1));

// Assume last column contains numbers for total calculation
const grandTotal = computed(() => {
  const lastIndex = headers.value.length - 1;
  return rows.value.reduce((sum, row) => {
    const val = parseFloat(row[lastIndex]);
    return sum + (isNaN(val) ? 0 : val);
  }, 0);
});
</script>
