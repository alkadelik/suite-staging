<script setup>
import { ref } from "vue";
import TextInput from "~/components/common/text-input.vue";
import AppButton from "~/components/common/app-button.vue";

const props = defineProps({ modelValue: Object, loading: Boolean });
const emit = defineEmits(["update:modelValue", "create"]);

const form = ref({ ...props.modelValue });

const onSubmit = () => {
  emit("update:modelValue", form.value);
  emit("create");
};
</script>

<template>
  <form class="space-y-5" @submit.prevent="onSubmit">
    <div class="text-brand-400">
      <h2 class="text-3xl mb-1 font-bold">Pop In, Sell Out!</h2>
      <p class="text-base">No stress. Just sales. Join the pop-up.</p>
    </div>

    <TextInput
      v-model="form.event_name"
      label="PopUp Name"
      placeholder="e.g GTCO, Nigerbrand"
      required
    />

    <div class="grid grid-cols-2 gap-4">
      <TextInput v-model="form.start_date" label="Start Date" type="date" required class="w-full" />

      <TextInput
        v-model="form.end_date"
        label="End Date"
        type="date"
        :min="form.start_date"
        required
        class="w-full"
      />
    </div>

    <TextInput
      v-model.number="form.participant_fee"
      label="Participation Fee"
      type="number"
      placeholder="e.g 4000"
      required
    />

    <div class="py-6" />

    <div class="fixed bottom-0 inset-x-0 p-2 bg-brand-50 z-10">
      <AppButton
        type="submit"
        :loading="props.loading"
        :disabled="props.loading"
        label="Create Popup"
        icon="bi:arrow-right"
        class="w-full flex-row-reverse gap-4"
      />
    </div>
  </form>
</template>
