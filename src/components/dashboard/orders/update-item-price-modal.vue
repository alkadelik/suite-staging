<script setup>
import { ref } from "vue";
import AppButton from "~/components/common/app-button.vue";
import Modal from "~/components/common/modal.vue";
import TextInput from "~/components/common/text-input.vue";

defineProps({
  modelValue: Boolean,
  loading: Boolean,
  id: [String, Number],
  orderDate: String,
});
const emit = defineEmits(["update:modelValue", "submit"]);

const price = ref("");

const onSubmit = () => {
  emit("submit", { price: price.value });
};
</script>

<template>
  <Modal
    :open="modelValue"
    title="Update price for Derby Shoes"
    size="md"
    centered
    @update:open="emit('update:modelValue', $event)"
  >
    <form class="flex flex-col gap-4" @submit.prevent="onSubmit">
      <TextInput v-model="price" label="Price" type="amount" required />

      <AppButton type="submit" label="Update Price" :loading="loading" class="w-full" />
    </form>
  </Modal>
</template>
