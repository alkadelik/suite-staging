<script setup>
import { Icon } from "@iconify/vue";
import { ref } from "vue";
import AppButton from "~/components/common/app-button.vue";
import { formatDate } from "~/utilities/formatDate";
import { formatNaira } from "~/utilities/formatNaira";
import { pluralize } from "~/utilities/pluralize";

defineProps({
  loading: Boolean,
  event: { type: Object, default: () => ({}) },
  selectedProducts: { type: Array, default: () => [] },
});

const emit = defineEmits(["submit", "prev"]);

const removeColon = (str, capitalize = true) => {
  const finalStr = str?.includes(":") ? str.split(":")[1].trim() : str?.trim();
  return capitalize ? finalStr : finalStr.replace(/\b\w/g, (char) => char.toUpperCase());
};

const getComboName = (sku) =>
  removeColon(sku.option1) + (sku.option2 ? " / " + removeColon(sku.option2) : "");

const expandView = ref({});

const getTotalQty = (item) => {
  if (!item.has_variant) return item.quantity;
  return item.sku
    .filter((x) => item.selected_skus.includes(x.sku))
    .reduce((acc, curr) => acc + curr.event_qty, 0);
};
</script>

<template>
  <div>
    <div>
      <h2 class="text-2xl font-bold mb-3">Summary</h2>

      <!-- PopUp Info -->
      <section>
        <div class="flex justify-between items-center mb-1">
          <h3 class="text-base text-brand-300">PopUp Details</h3>
        </div>
        <div class="flex justify-between items-start gap-1 mb-1">
          <h4 class="text-2xl">{{ event.event_name }}</h4>
          <span class="text-brand-400">{{ formatNaira(event.participant_fee) }}</span>
        </div>
        <p class="text-brand-400">
          {{ formatDate(event.start_date) + " - " + formatDate(event.end_date) }}
        </p>
      </section>

      <!-- Product Info -->
      <section class="mt-8 mb-12">
        <div class="flex justify-between items-center mb-2">
          <h3 class="text-base text-brand-300">Product Information</h3>
        </div>

        <div class="space-y-4">
          <div
            v-for="item in selectedProducts"
            :key="item.id"
            class="bg-brand-50 border border-brand-200 p-3 rounded-xl"
            @click="expandView[item.id] = !expandView[item.id]"
          >
            <div class="flex gap-2.5">
              <img v-if="item.image" :src="item.image" class="h-12 w-12 rounded-lg object-cover" />
              <span
                v-else
                class="h-12 w-12 rounded-lg bg-brand-200 flex items-center justify-center"
              >
                <Icon icon="uim:box" class="text-brand-500 h-8 w-8" />
              </span>
              <div class="text-sm flex-1 truncate">
                <h4 class="text-sm truncate mb-1">{{ item.product_name }}</h4>
                <span v-if="!item.has_variant" class="truncate text-sm font-medium">
                  {{ formatNaira(item.price_sold) }}
                </span>
                <span v-else>
                  {{
                    item.selected_skus.length +
                    " " +
                    pluralize("variant", item.selected_skus.length)
                  }}
                </span>
              </div>
              <div class="text-sm">Qty: {{ getTotalQty(item) }}</div>
            </div>

            <hr
              class="border-brand-200 my-2"
              :class="{ hidden: !(item.has_variant && expandView[item.id]) }"
            />

            <div v-if="item.has_variant && expandView[item.id]" class="space-y-3">
              <div
                v-for="(sku, m) in item.sku.filter((x) => item.selected_skus.includes(x.sku))"
                :key="m"
                class="flex justify-between gap-1 w-full"
              >
                <div class="flex items-center gap-1">
                  <span class="capitalize text-sm">
                    {{ getComboName(sku) }}
                  </span>
                  <Icon icon="mdi:dot" />
                  <span class="text-sm"
                    >Qty: {{ sku.event_qty }}
                    <span class="text-brand-300"> / {{ sku.qty }} </span>
                  </span>
                </div>

                <span>{{ formatNaira(sku.event_price) }}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div class="py-6" />

      <!-- Buttons -->
      <div class="bg-brand-100 border-t border-brand-200 fixed bottom-0 w-full p-2 -left-0 mt-4">
        <div class="flex gap-2">
          <AppButton
            label="Back"
            icon="bi:arrow-left"
            class="w-1/3"
            variant="outlined"
            @click="emit('prev')"
          />

          <AppButton
            label="Add Products to PopUp"
            :loading="loading"
            class="w-2/3"
            @click="emit('submit')"
          />
        </div>
      </div>
    </div>
  </div>
</template>
