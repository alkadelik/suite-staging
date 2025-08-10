<script setup>
import { ref } from "vue";
import { toast } from "vue3-toastify";
import AppButton from "~/components/common/app-button.vue";
import Modal from "~/components/common/modal.vue";
import RadioGroup from "~/components/common/radio-group.vue";
import SelectInput from "~/components/common/select-input.vue";
import TextAreaInput from "~/components/common/text-area-input.vue";
import TextInput from "~/components/common/text-input.vue";
import { useRaiseOrderIssue } from "~/composables/api/sales/orders";

const props = defineProps({ modelValue: Boolean, id: Number });
const emit = defineEmits(["update:modelValue", "submit"]);

const form = ref({
  title: "",
  status: { label: "", value: "" },
  severity: "medium",
  note: "",
});

const { mutate: raiseIssueFn, isPending: loading } = useRaiseOrderIssue();

const onSubmit = () => {
  raiseIssueFn(
    { ...form.value, status: form.value.status.value, order: props.id },
    {
      onSuccess: () => {
        toast.success("Complaint ADDED successfully");
        form.value = { title: "", status: { label: "", value: "" }, severity: "medium", note: "" };
        emit("submit");
      },
    },
  );
};
</script>

<template>
  <Modal
    :open="modelValue"
    title="Add Complaint"
    size="md"
    centered
    @update:open="emit('update:modelValue', $event)"
  >
    <form class="flex flex-col gap-4" @submit.prevent="onSubmit">
      <TextInput v-model="form.title" label="Complaint title" required />

      <SelectInput
        v-model="form.status"
        label="Status"
        :options="[
          { label: 'Merchant action required', value: 'merchant_action_required' },
          { label: 'Customer action required', value: 'customer_action_required' },
        ]"
        required
      />

      <RadioGroup
        v-model="form.severity"
        label="Severity"
        :options="['Low', 'Medium', 'High'].map((v) => ({ label: v, value: v.toLowerCase() }))"
      />

      <TextAreaInput v-model="form.note" label="Note" rows="3" required />

      <AppButton type="submit" label="Save Complaint" :loading="loading" class="w-full" />
    </form>
  </Modal>
</template>
