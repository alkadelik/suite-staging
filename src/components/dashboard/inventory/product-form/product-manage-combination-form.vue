<script setup>
import { ref, watch, computed } from "vue";
import TextInput from "~/components/common/text-input.vue";
import AppButton from "~/components/common/app-button.vue";
import AlertBox from "~/components/common/alert-box.vue";
import { keyPressNumberOnly } from "~/utilities/validations";

const props = defineProps({ modelValue: Array, form: Object });
const emit = defineEmits(["update:modelValue", "update:form", "next", "prev"]);

const form = computed({
  get: () => props.form,
  set: (val) => emit("update:modelValue", val),
});

// Function to get all combinations of variant values
const getCombinations = (arrays) => {
  return arrays.reduce(
    (acc, values) => acc.flatMap((prev) => values.map((value) => [...prev, value])),
    [[]],
  );
};

const variantCombinations = ref([]);

const firstPriceSet = ref(false);

// Watch form changes and generate new combinations dynamically
watch(
  () => props.form.variants,
  (newVariants) => {
    const valuesArray = newVariants.map((v) => v.values);

    if (valuesArray.some((arr) => arr.length === 0)) {
      variantCombinations.value = [];
      return;
    }

    // Create a Set of existing combination names to check if we're regenerating
    const existingCombos = new Map(props.modelValue.map((combo) => [combo.name, combo]));

    const newCombos = getCombinations(valuesArray).map((combo) => {
      const name = combo.join(" / ");
      const existing = existingCombos.get(name);

      return { name, quantity: existing?.quantity ?? 0, price: existing?.price || "" };
    });

    variantCombinations.value = newCombos;
    emit("update:modelValue", newCombos);

    firstPriceSet.value = false;
  },
  { deep: true, immediate: true },
);

// Watch local state and sync with parent
watch(
  variantCombinations,
  (newVarCombo) => {
    if (newVarCombo.length > 1) {
      // lowest priced variant
      form.value.price = newVarCombo.find((combo) =>
        newVarCombo.every(
          (x) =>
            Number(x.price.replace(/[^0-9]/g, "")) >= Number(combo.price.replace(/[^0-9]/g, "")),
        ),
      ).price;
      if (newVarCombo.length > 1) {
        form.value.total_stock = newVarCombo.reduce((acc, curr) => {
          acc += Number(curr.quantity) || 0;
          return acc;
        }, 0);
      }
      emit("update:modelValue", newVarCombo);
    }
  },
  { deep: true, immediate: true },
);

watch(
  form,
  (newVal) => {
    emit("update:form", newVal);
  },
  { deep: true },
);
</script>

<template>
  <form class="space-y-4" @submit.prevent="emit('next')">
    <template v-if="variantCombinations.length > 1">
      <AlertBox
        label="Combinations"
        text="Enter available quantity and price for each variant combination."
      />

      <div class="mb-6">
        <div class="grid grid-cols-8 text-sm bg-brand-50 font-medium">
          <div class="px-2 py-2 col-span-3">Variant</div>
          <div class="px-2 py-2 col-span-2">Quantity</div>
          <div class="px-2 py-2 col-span-3">Price</div>
        </div>

        <div
          v-for="(combo, index) in variantCombinations"
          :key="index"
          class="grid grid-cols-8 border-b border-brand-200 last:border-0 text-sm items-center"
        >
          <div class="px-2 py-2 col-span-3 text-sm capitalize">{{ combo.name }}</div>
          <div class="px-2 py-2 col-span-2">
            <TextInput
              v-model="variantCombinations[index].quantity"
              type="number"
              dense
              placeholder="0"
              @input="
                (e) => {
                  let val = e.target.value.replace(/^0+(?!$)/, '');
                  if (val === '' || val === '0') {
                    val = '0';
                  }
                  variantCombinations[index].quantity = val;
                  // Prevent clearing the 0
                  if (e.target.value === '') {
                    e.target.value = '0';
                  }
                }
              "
            />
          </div>
          <div class="px-2 py-2 col-span-3">
            <TextInput
              v-model="variantCombinations[index].price"
              type="text"
              dense
              placeholder="5000"
              required
              @input="
                (e) => {
                  const val = e.target.value.replace(/[^0-9]/g, '');
                  variantCombinations[index].price = Number(val).toLocaleString();
                }
              "
              @change="
                (e) => {
                  const rawVal = e.target.value.replace(/[^0-9]/g, '');
                  const formattedVal = Number(rawVal).toLocaleString();

                  if (!firstPriceSet && rawVal) {
                    firstPriceSet = true;
                    variantCombinations.forEach((combo, i) => {
                      if (i !== index && (!combo.price || combo.price === '')) {
                        combo.price = formattedVal;
                      }
                    });
                  }
                }
              "
              @keypress="keyPressNumberOnly"
            />
          </div>
        </div>
      </div>

      <div class="py-10" />
    </template>
    <template v-else>
      <div class="space-y-4">
        <AlertBox
          label="Price & Quantity"
          text="Enter available quantity and price for each variant combination."
        />

        <TextInput
          v-model="form.price"
          label="Price"
          placeholder="e.g. 20500"
          required
          @input="
            (e) => {
              const val = e.target.value.replace(/[^0-9]/g, '');
              form.price = Number(val).toLocaleString();
            }
          "
          @keypress="keyPressNumberOnly"
        />

        <TextInput
          v-model="form.total_stock"
          type="number"
          label="Total Stock"
          placeholder="e.g. 50"
          required
          @input="
            (e) => {
              let val = e.target.value.replace(/^0+(?!$)/, '');
              if (val === '' || val === '0') {
                val = '0';
              }
              form.total_stock = val;
              // Prevent clearing the 0
              if (e.target.value === '') {
                e.target.value = '0';
              }
            }
          "
        />
      </div>
    </template>

    <div class="fixed bottom-0 inset-x-0 p-2 bg-brand-50 z-10">
      <div class="flex gap-2">
        <AppButton label="Back" variant="outlined" class="w-1/3" @click="emit('prev')" />
        <AppButton type="submit" label="Review" class="w-2/3" />
      </div>
    </div>
  </form>
</template>
