<script setup>
import Modal from "~/components/common/modal.vue";
import { reactive, ref, computed } from "vue";
import RadioGroup from "~/components/common/radio-group.vue";
import SelectInput from "~/components/common/select-input.vue";
import MultiSelectTags from "~/components/common/multi-select-tags.vue";
import TextInput from "~/components/common/text-input.vue";
import AppButton from "~/components/common/app-button.vue";

defineProps({ modelValue: Boolean, loading: Boolean, items: Array });
const emit = defineEmits(["update:modelValue", "submit"]);

const today = new Date().toISOString().split("T")[0]; // e.g., "2025-07-17"

const form = reactive({
  fields: [],
  period: { label: "All", value: "all" },
  activity: "",
});

const fields = ref([
  { label: "First Name", value: "first_name" },
  { label: "Last Name", value: "last_name" },
  { label: "Email", value: "email" },
  { label: "Phone", value: "phone" },
  { label: "Created", value: "created" },
  { label: "Last Purchase", value: "last_purchase" },
  { label: "Lifetime Orders", value: "lifetime_orders" },
  { label: "Net Spend", value: "net_spend" },
]);

const isCustomPeriod = computed(() => form.period?.value === "custom");

const isFormValid = computed(() => {
  const hasFields = form.fields.length > 0;
  const hasActivity = !!form.activity;
  const hasPeriod = !!form.period?.value;

  if (isCustomPeriod.value) {
    return (
      hasFields &&
      hasActivity &&
      hasPeriod &&
      form.start_date &&
      form.end_date &&
      form.end_date <= today
    );
  }

  return hasFields && hasActivity && hasPeriod;
});

const handleSubmit = () => {
  emit("submit", form);
};
</script>

<template>
  <Modal
    :open="modelValue"
    title="Export Customer List"
    size="md"
    @update:open="emit('update:modelValue', $event)"
  >
    <form class="flex flex-col gap-3" @submit.prevent="handleSubmit">
      <MultiSelectTags
        v-model="form.fields"
        label="Fields"
        placeholder="Select tags"
        :options="fields"
      />

      <SelectInput
        v-model="form.period"
        label="Period"
        :options="[
          { label: 'All', value: 'all' },
          { label: 'This month', value: 'this_month' },
          { label: 'Last 30 days', value: 'last_30_days' },
          { label: 'Last 60 days', value: 'last_60_days' },
          { label: 'Custom', value: 'custom' },
        ]"
        dense
      />

      <!-- Show if custom period -->
      <div v-if="isCustomPeriod" class="flex gap-3">
        <TextInput
          v-model="form.start_date"
          label="Start Date"
          type="date"
          class="w-full"
          max="{{ today }}"
        />
        <TextInput
          v-model="form.end_date"
          label="End Date"
          type="date"
          class="w-full"
          :max="today"
        />
      </div>

      <RadioGroup
        v-model="form.activity"
        label="Activity"
        dense
        :options="[
          { label: 'All', value: 'all' },
          { label: 'Active', value: 'active' },
          { label: 'Inactive', value: 'inactive' },
        ]"
      />

      <AppButton
        type="submit"
        label="Send CSV to My Email"
        class="mt-2"
        :loading="loading"
        :disabled="!isFormValid"
      />
    </form>
  </Modal>
</template>
