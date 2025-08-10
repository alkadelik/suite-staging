<script setup>
import { ref, watch } from "vue";
import AppButton from "~/components/common/app-button.vue";
import Modal from "~/components/common/modal.vue";
import TextInput from "~/components/common/text-input.vue";

const props = defineProps({ modelValue: Boolean, loading: Boolean, orderDate: String });
const emit = defineEmits(["update:modelValue", "submit"]);

const date = ref("");

watch(
  () => props.modelValue,
  () => {
    date.value = props.orderDate.split("T")[0];
  },
);

const onSubmit = () => {
  emit("submit", { order_date: date.value });
};
</script>

<template>
  <Modal
    :open="modelValue"
    title="Edit Order Date"
    size="md"
    centered
    @update:open="emit('update:modelValue', $event)"
  >
    <form class="flex flex-col gap-4" @submit.prevent="onSubmit">
      <TextInput
        v-model="date"
        label="Date"
        type="date"
        required
        :max="new Date().toISOString().slice(0, 10)"
      />

      <AppButton type="submit" label="Send for Approval" :loading="loading" class="w-full" />
    </form>
  </Modal>
</template>
