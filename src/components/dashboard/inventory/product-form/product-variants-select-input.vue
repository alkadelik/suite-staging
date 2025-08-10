<script setup>
import { ref, computed } from "vue";
import { Listbox, ListboxButton, ListboxOptions, ListboxOption } from "@headlessui/vue";
import { Icon } from "@iconify/vue";
import TextInput from "~/components/common/text-input.vue";

const props = defineProps({
  modelValue: [String, Object],
  options: { type: Array, required: true },
  label: String,
  placeholder: { type: String, default: "Select..." },
  required: Boolean,
  menuDirection: { type: String, default: "down" },
  dense: Boolean,
  valueProp: { type: String, default: "value" },
  labelProp: { type: String, default: "label" },
});

const emit = defineEmits(["update:modelValue"]);

const showCustomModal = ref(false);
const customVariantName = ref("");
const lastSelected = ref(null);

// Local options including custom ones
const customOptions = ref([]);
const allOptions = computed(() => [...props.options, ...customOptions.value]);

const selectedOption = computed({
  get: () => allOptions.value.find((opt) => opt[props.valueProp] === props.modelValue) || null,
  set: (option) => {
    if (option?.[props.valueProp] === "custom_variant") {
      showCustomModal.value = true;
      lastSelected.value = option;
    } else {
      emit("update:modelValue", option?.[props.valueProp]);
    }
  },
});

const addCustomVariant = () => {
  const name = customVariantName.value.trim();
  if (!name) return;

  const value = name.toLowerCase().replace(/\s+/g, "_");
  const newVariant = {
    [props.labelProp]: name,
    [props.valueProp]: value,
  };

  // Add to local options
  customOptions.value.push(newVariant);

  // Emit new value
  emit("update:modelValue", newVariant[props.valueProp]);

  // Reset modal
  showCustomModal.value = false;
  customVariantName.value = "";
  lastSelected.value = null;
};

const cancelCustomVariant = () => {
  showCustomModal.value = false;
  customVariantName.value = "";
  lastSelected.value = null;
};
</script>

<template>
  <div class="relative">
    <label
      v-if="label"
      class="mb-1 block text-brand-400 capitalize"
      :class="dense ? 'text-xs' : 'text-sm'"
    >
      {{ label }}<span v-if="required" class="text-red-500">*</span>
    </label>

    <Listbox v-model="selectedOption">
      <div class="relative">
        <!-- Button -->
        <ListboxButton
          :class="[
            'w-full cursor-pointer rounded-lg bg-brand-50 border border-brand-200 px-4 text-left focus:border-brand-500 focus:outline-none focus:ring focus:ring-brand-500/10',
            dense ? 'h-10 py-1.5 pl-2.5 pr-1 text-xs' : 'h-12 py-2.5 pl-4 pr-2 text-sm',
            'flex items-center gap-1 min-w-[5.75rem]',
            !selectedOption && !modelValue ? 'text-brand-300' : 'text-brand-600',
          ]"
        >
          <span class="block truncate flex-1">
            {{ selectedOption?.[labelProp] || modelValue || placeholder }}
          </span>
          <Icon
            icon="mdi:menu-down"
            class="ml-1 text-brand-300"
            :class="dense ? 'h-5 w-5' : 'h-6 w-6'"
          />
        </ListboxButton>

        <!-- Hidden select for form validation -->
        <select
          v-if="required"
          :value="modelValue"
          :name="label"
          :required="required"
          class="w-full z-0 h-[1px] select-none text-transparent bg-transparent absolute bottom-0 left-0 !outline-none opacity-0 pointer-events-none"
          @click.prevent
          @change.prevent
        >
          <option value="" disabled selected></option>
          <option v-for="(e, i) in options" :key="i" :value="e[valueProp]">
            {{ e[labelProp] }}
          </option>
        </select>

        <!-- Dropdown options -->
        <transition
          leave-active-class="transition duration-100 ease-in"
          leave-from-class="opacity-100"
          leave-to-class="opacity-0"
        >
          <ListboxOptions
            class="absolute z-10 mb-1 w-full max-h-60 overflow-auto py-2 rounded-lg bg-white shadow-md ring-1 ring-black/10 focus:outline-none"
            :class="menuDirection === 'up' ? 'bottom-full' : 'top-full'"
          >
            <ListboxOption
              v-for="item in allOptions"
              :key="item[valueProp]"
              v-slot="{ active, selected }"
              :value="item"
              as="template"
            >
              <li
                :class="[
                  active || selected ? 'bg-brand-100 text-brand-500' : 'text-brand-600',
                  'relative cursor-pointer select-none py-2 px-4',
                  dense ? 'text-xs' : 'text-sm',
                ]"
              >
                <span :class="[selected ? 'font-medium' : 'font-normal', 'block truncate']">
                  {{ item[labelProp] }}
                </span>
              </li>
            </ListboxOption>
          </ListboxOptions>
        </transition>
      </div>
    </Listbox>

    <!-- Custom Variant Modal -->
    <div
      v-if="showCustomModal"
      class="absolute w-full z-10 bg-white border border-brand-200 shadow-lg rounded-lg p-4 space-y-3"
      :class="menuDirection === 'up' ? 'bottom-full' : 'top-full mt-2'"
    >
      <label class="block text-lg font-semibold text-brand-600">Add Custom Variant</label>
      <TextInput
        v-model="customVariantName"
        type="text"
        label="Variant name"
        placeholder="E.g. Size, Color etc."
      />
      <div class="flex justify-end gap-2">
        <button
          type="button"
          class="text-sm px-3 py-1.5 rounded border text-brand-500 border-brand-300 hover:bg-brand-50"
          @click="cancelCustomVariant"
        >
          Cancel
        </button>
        <button
          type="button"
          class="text-sm px-3 py-1.5 rounded bg-brand-500 text-white hover:bg-brand-600"
          @click="addCustomVariant"
        >
          Add Variant
        </button>
      </div>
    </div>
  </div>
</template>
