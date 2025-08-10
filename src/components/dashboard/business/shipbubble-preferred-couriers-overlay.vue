<template>
  <div class="fixed top-0 left-0 w-full h-full font-sans z-30">
    <div class="w-full h-full overflow-y-auto z-50 bg-white text-black flex flex-col">
      <button
        class="w-full py-2 bg-brand-500 text-white flex justify-center items-center"
        @click="backToLeyyow"
      >
        <div class="flex gap-2 items-center">
          <AppIcon name="ArrowLeft" />
          <p class="text-xs">Return to Leyyow</p>
        </div>
      </button>
      <div class="py-3 flex flex-col flex-1">
        <div class="flex flex-col justify-center items-center pt-3 gap-3 text-center px-5">
          <img
            src="../../../assets/images/shipbubble-logo.png"
            alt="shipbubble logo"
            class="w-2/5 mb-2"
          />
          <h3 class="font-bold text-xl">Select Preferred Couriers</h3>
          <p class="text-xs">Please Select your preferred delivery providers.</p>
        </div>

        <div class="flex-1 flex flex-col">
          <div class="px-5 py-3 mt-3 bg-[#FAFAFA] flex flex-col">
            <div class="flex justify-end">
              <div
                class="inline-flex items-center px-2 py-1 rounded-full text-[10px] font-semibold"
                :class="
                  selectedOptions.length
                    ? 'bg-black/20 text-black'
                    : 'bg-[#F44336]/20 text-[#F44336]'
                "
              >
                <p>{{ selectedOptions.length }} Selected</p>
              </div>
            </div>

            <div class="mt-3">
              <input
                v-model="searchQuery"
                type="text"
                name="search"
                placeholder="Search couriers"
                class="w-full py-3 px-2 border-gray-200 border-2 rounded-md text-xs placeholder:text-black/60 placeholder:text-xs focus:border-black/60 focus:outline-none"
              />
            </div>

            <div class="space-y-2 mt-4 max-h-64 overflow-y-auto no-scrollbar flex-1">
              <div v-if="isGettingCouriers" class="flex items-center justify-center">
                <LoadingIcon icon-class="text-black h-6 w-6" />
              </div>
              <div
                v-for="option in filteredOptions"
                v-else
                :key="option.id"
                class="rounded-lg border transition-all overflow-hidden border-gray-200"
              >
                <div
                  class="p-2.5 cursor-pointer rounded-lg bg-white"
                  @click="toggleOption(option.id)"
                >
                  <Checkbox
                    :model-value="isSelected(option.id)"
                    class="flex items-start justify-between space-x-3"
                    check-position="right"
                    check-color="#000"
                    size="14"
                    @update:model-value="toggleOption(option.id)"
                  >
                    <template #default>
                      <div class="flex">
                        <img
                          :src="option.pin_image"
                          alt="courier logo"
                          class="w-10 border border-gray-200 rounded-md"
                        />

                        <div class="flex-1 flex flex-col justify-between ms-2">
                          <p class="text-xs font-bold text-black">{{ option.name }}</p>
                          <div class="flex text-[#838383] items-center relative">
                            <Icon icon="mdi:star-outline" class="relative bottom-0.5" />
                            <p class="text-[10px] ms-0.5">4.3</p>
                            <p class="text-[10px] ms-1">(100 reviews)</p>
                            <CourierMotorcycle class="ms-3" />
                            <p class="text-[10px] ms-1.5">Good</p>
                          </div>
                        </div>
                      </div>
                    </template>
                  </Checkbox>
                </div>
              </div>
            </div>
          </div>

          <div class="px-5 py-">
            <AppButton
              label="Complete Setup"
              type="button"
              :disabled="!selectedOptions.length"
              :loading="loading"
              class="!bg-[#D93855] mt-4 w-full"
              @click="handleCouriersSubmit"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup>
import { ref, computed } from "vue";
import AppIcon from "../../common/app-icon.vue";
import AppButton from "../../common/app-button.vue";
import Checkbox from "~/components/common/checkbox.vue";
import { Icon } from "@iconify/vue";
import CourierMotorcycle from "~/assets/icons/courier-motorcycle.vue";
import { useGetCouriers } from "~/composables/api/auth";
import LoadingIcon from "../../common/loading-icon.vue";

const emit = defineEmits([
  "close",
  "update:authForm",
  "update:courierOptions",
  "submitAuthForm",
  "submitCouriers",
]);

const props = defineProps({
  authForm: Object,
  courierOptions: Array,
  currentStep: Number,
  loading: Boolean,
});

const searchQuery = ref("");

const backToLeyyow = () => {
  emit("close");
};

const { data: shippingOptions, isPending: isGettingCouriers } = useGetCouriers();
const filteredOptions = computed(() => {
  if (searchQuery.value === "") return shippingOptions.value;
  return shippingOptions.value.filter((v) =>
    v.name.toLowerCase().includes(searchQuery.value.toLowerCase()),
  );
});
const selectedOptions = computed({
  get: () => props.courierOptions,
  set: (val) => emit("update:courierOptions", val),
});
const toggleOption = (value) => {
  if (selectedOptions.value.includes(value)) {
    selectedOptions.value = selectedOptions.value.filter((v) => v !== value);
  } else {
    selectedOptions.value.push(value);
  }
};
const isSelected = (value) => selectedOptions.value.includes(value);
const handleCouriersSubmit = () => {
  emit("submitCouriers", selectedOptions.value);
};
</script>
