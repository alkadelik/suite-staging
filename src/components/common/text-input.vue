<script setup>
import { Icon } from "@iconify/vue";
import { ref, computed } from "vue";

const props = defineProps({
  modelValue: { type: [String, Number] },
  type: { type: String, default: "text" },
  placeholder: String,
  label: String,
  required: Boolean,
  dense: Boolean,
  disabled: Boolean,
  min: { type: [String, Number] },
  max: { type: [String, Number] },
  appendIcon: String,
  suffix: String,
  prefix: String,
  error: String,
  hint: String,
  name: String,
  tooltipText: String,
});

const emit = defineEmits([
  "update:modelValue",
  "enter",
  "click:append",
  "input",
  "keypress",
  "change",
]);
const showPassword = ref(false);
const inputType = computed(() =>
  props.type === "password" ? (showPassword.value ? "text" : "password") : props.type,
);
</script>

<template>
  <div>
    <label v-if="label" class="mb-1 block text-brand-400" :class="dense ? 'text-xs' : 'text-sm'">
      {{ label }}<span v-if="required" class="text-red-500">*</span>
      <span v-if="tooltipText" v-tooltip.right="tooltipText" class="inline-flex align-middle ml-1">
        <Icon icon="mdi:information-outline" class="text-brand-300" :size="18" />
      </span>
    </label>
    <div class="relative">
      <span
        v-if="prefix"
        class="absolute h-[90%] w-max top-0.5 left-px rounded-l-lg text-sm flex items-center pl-1.5 pr-2.5 border-r border-brand-200 text-brand-300"
        :class="disabled ? 'bg-gray-200' : 'bg-brand-50'"
      >
        {{ prefix }}
      </span>
      <input
        :type="inputType"
        :placeholder="placeholder"
        :value="modelValue"
        :class="[
          'w-full rounded-lg bg-brand-50 border border-brand-200',
          dense ? 'h-10 px-3 py-1.5' : 'h-12 px-4 py-2.5',
          prefix && '!pl-14',
          'text-sm text-brand-600 placeholder:text-brand-300 placeholder:font-light',
          'focus:border-brand-500 focus:outline-none focus:ring focus:ring-brand-500/10 disabled:bg-gray-200 disabled:opacity-80',
        ]"
        :required="required"
        :min="min"
        :max="max"
        v-bind="$attrs"
        :name="name"
        :disabled="disabled"
        @input="
          (e) => {
            emit(
              'update:modelValue',
              type === 'number' ? Number(e.target.value) || null : e.target.value,
            );
            emit('input', e);
          }
        "
        @change="emit('change', $event)"
        @keypress="emit('keypress', $event)"
        @keydown="
          (e) => {
            if (props.type === 'number' && ['e', 'E', '+', '-'].includes(e.key)) {
              e.preventDefault();
            }
            emit('keypress', e);
          }
        "
      />
      <button
        v-if="props.type === 'password'"
        type="button"
        class="absolute inset-y-0 right-3 text-base text-brand-300 outline-none"
        @click="showPassword = !showPassword"
      >
        <Icon :icon="showPassword ? 'mdi:hide' : 'mdi:show'" />
      </button>

      <Icon
        v-if="appendIcon"
        :icon="appendIcon"
        class="absolute top-3.5 h-5 w-5 right-2 text-brand-500"
        @click="emit('click:append')"
      />

      <span
        v-if="suffix"
        class="absolute h-[90%] w-max top-0.5 right-px rounded-r-lg flex items-center px-1.5 border-0 text-brand-300"
        :class="disabled ? 'bg-gray-200' : 'bg-brand-50'"
      >
        {{ suffix }}
      </span>
    </div>
    <p v-if="error || hint" :class="[error ? 'text-red-500' : 'text-brand-300', 'text-xs mt-1']">
      {{ error || hint }}
    </p>
  </div>
</template>

<style scoped>
input {
  -webkit-appearance: none;
  appearance: none;
}
</style>
