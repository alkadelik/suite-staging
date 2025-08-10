<script setup>
import { ref } from "vue";
import AppButton from "~/components/common/app-button.vue";
import Chip from "~/components/common/chip.vue";
import ChangePlanModal from "~/components/dashboard/billing/change-plan-modal.vue";
import PlanFeaturesModal from "~/components/dashboard/billing/plan-features-modal.vue";

const plans = [
  { name: "Free", price: 0, productLimit: 20 },
  { name: "Starter", price: 10000, productLimit: "unlimited" },
  { name: "Business", price: 40000, productLimit: "unlimited" },
];

const activePlan = ref();
const showFeatures = ref(false);
const openPlan = ref(false);
</script>

<template>
  <div>
    <h2 class="text-base font-semibold mb-2">Plans</h2>

    <section class="space-y-4">
      <div
        v-for="plan in plans"
        :key="plan.name"
        class="bg-brand-50 border border-brand-200 p-4 rounded-lg"
      >
        <span class="text-sm text-brand-400">{{ plan.name }} Plan</span>
        <p class="text-xl font-semibold">
          <span v-if="plan.price" class="text-sm">&#8358;</span>
          {{ plan.price === 0 ? "Free" : Number(plan.price).toLocaleString() }}
        </p>
        <span class="text-sm text-brand-300">Upload {{ plan.productLimit }} products</span>

        <div class="flex justify-between items-end">
          <AppButton
            variant="text"
            icon="ep:top-right"
            label="Plan features"
            class="flex-row-reverse !font-normal"
            @click="
              showFeatures = true;
              activePlan = plan;
            "
          />
          <Chip
            v-if="!plan.price"
            label="Active plan"
            variant="success"
            dense
            @click="openPlan = true"
          />
          <AppButton v-else small label="Select Plan" />
        </div>
      </div>
    </section>

    <PlanFeaturesModal v-model="showFeatures" :plan="activePlan" />
    <ChangePlanModal v-model="openPlan" />
  </div>
</template>
