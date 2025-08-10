<template>
  <div class="flex flex-col items-center bg-green-50 py-4 rounded">
    <div class="w-full h-full relative">
      <Bar :data="chartData" :options="chartOptions" />
    </div>
    <div class="flex justify-between w-full mt-2 text-center text-sm font-medium font-[Manrope]">
      <div v-for="(week, index) in weeks" :key="index" class="flex flex-col items-center w-full">
        <p class="border-b border-brand-500 mb-2">
          {{ props.isAmount ? formatNaira(dataValues[index]) : dataValues[index] }}
        </p>
        <p class="text-gray-500 text-xs">{{ week }}</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { Bar } from "vue-chartjs";
import { Chart as ChartJS, BarElement, CategoryScale, LinearScale } from "chart.js";
import { computed } from "vue";
import { formatNaira } from "~/utilities/formatNaira";

ChartJS.register(BarElement, CategoryScale, LinearScale);

const props = defineProps({
  data: {
    type: Object,
    required: true,
  },
  noOfDays: {
    type: Number,
    required: true,
  },
  isAmount: {
    type: Boolean,
    required: true,
  },
});

const weeks = computed(() => {
  const labels = [];
  const maxWeeks = Math.ceil(props.noOfDays / 7); // e.g. 31 => 5 weeks
  for (let i = 0; i < maxWeeks; i++) {
    const start = i * 7 + 1;
    const end = Math.min(start + 6, props.noOfDays);
    labels.push(`${start}–${end}`);
  }
  return labels;
});

const dataValues = computed(() => {
  return weeks.value.map((_, i) => props.data[i + 1] || 0);
});

const chartData = computed(() => ({
  labels: weeks.value,
  datasets: [
    {
      data: dataValues.value,
      backgroundColor: "#008060",
      borderRadius: 4,
      barThickness: 20,
    },
  ],
}));

const chartOptions = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  scales: {
    x: { display: false },
    y: { display: false },
  },
  plugins: {
    legend: { display: false },
    tooltip: { enabled: false },
  },
}));
</script>

<style scoped>
/* Optional: adjust bar spacing */
.chartjs-render-monitor {
  margin-bottom: 0;
}
</style>
