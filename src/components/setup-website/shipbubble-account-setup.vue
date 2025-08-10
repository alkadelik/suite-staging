<template>
  <div class="fixed top-0 left-0 w-full h-full font-sans">
    <div
      v-if="currentStep === 1 || currentStep === 2"
      class="w-full h-full overflow-y-auto z-50 bg-white text-black flex flex-col"
    >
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
            src="../../assets/images/shipbubble-logo.png"
            alt="shipbubble logo"
            class="w-2/5 mb-2"
          />

          <div class="p-2 font-semibold text-xs rounded-full bg-black/10">
            Step {{ currentStep }} / 2
          </div>

          <h3 v-if="currentStep === 1" class="font-bold text-xl">Create Shipping Account</h3>
          <h3 v-else class="font-bold text-xl">Select Preferred Couriers</h3>
          <p class="text-xs">Please Select your preferred delivery provider.</p>
        </div>

        <!-- step 1 -->
        <form
          v-show="currentStep === 1"
          class="mt-4 flex flex-col gap-4 px-5 flex-1"
          @submit.prevent="handleAuthSubmit"
        >
          <div>
            <label for="business_name" class="text-xs font-semibold">Business Name</label
            ><span class="text-red-500">*</span>
            <input
              v-model="authForm.business_name"
              type="text"
              name="business_name"
              placeholder="e.g solesnshades, smile socks"
              class="w-full py-3 px-2 border-brand-200 border rounded-md text-xs placeholder:text-black/60 placeholder:text-xs focus:border-black/60 focus:outline-none"
            />
          </div>

          <div>
            <label for="email" class="text-xs font-semibold">Business Email</label
            ><span class="text-red-500">*</span>
            <input
              v-model="authForm.email"
              type="text"
              name="email"
              placeholder="e.g solesnshades, smile socks"
              class="w-full py-3 px-2 border-brand-200 border rounded-md text-xs placeholder:text-black/60 placeholder:text-xs focus:border-black/60 focus:outline-none"
            />
          </div>

          <div>
            <label for="phone" class="text-xs font-semibold">Phone Number</label
            ><span class="text-red-500">*</span>
            <input
              v-model="authForm.phone"
              type="text"
              name="phone"
              placeholder="e.g 09039336005"
              class="w-full py-3 px-2 border-brand-200 border rounded-md text-xs placeholder:text-black/60 placeholder:text-xs focus:border-black/60 focus:outline-none"
            />
          </div>

          <div>
            <label for="password" class="text-xs font-semibold">Password</label
            ><span class="text-red-500">*</span>
            <input
              v-model="authForm.password"
              type="password"
              name="password"
              placeholder="e.g solesnshades, smile socks"
              class="w-full py-3 px-2 border-brand-200 border rounded-md text-xs placeholder:text-black/60 placeholder:text-xs focus:border-black/60 focus:outline-none"
            />
          </div>

          <div>
            <label for="address" class="text-xs font-semibold">Store Address</label
            ><span class="text-red-500">*</span>
            <AddressAutocompleteOSM
              v-model="authForm.address"
              placeholder="Enter your store address"
            />
          </div>

          <AppButton
            label="Next"
            type="submit"
            :disabled="!authFormIsValid"
            :loading="loading"
            class="!bg-[#D93855] mt-4"
          />
        </form>

        <!-- step 2  -->
        <div v-show="currentStep === 2" class="flex-1 flex flex-col">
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
    <div
      v-else
      class="w-full h-full overflow-y-auto z-50 bg-white text-black flex justify-center items-center px-10"
    >
      <div class="flex flex-col gap-3 justify-center items-center text-center">
        <Confetti />
        <h2 class="font-bold text-2xl mt-2">Setup Complete!</h2>
        <p>Returning to Leyyow</p>
        <div class="flex items-center gap-1">
          <div
            class="w-14 h-14 rounded-3xl bg-[#D93855] border-4 border-solid border-[#f7d7dd] p-3"
          >
            <img src="../../assets/images/shipbubble-s.png" alt="shipbubble logo" />
          </div>
          <img src="../../assets/images/shipbubble-arrow.png" alt="red arrow" />
          <div
            class="w-14 h-14 rounded-3xl bg-[#008060] border-4 border-solid border-[#cce5df] p-3"
          ></div>
        </div>
        <div class="flex items-center justify-center">
          <LoadingIcon icon-class="text-black h-6 w-6" />
        </div>
      </div>
    </div>
  </div>
</template>
<script setup>
import { ref, computed } from "vue";
import AppIcon from "../common/app-icon.vue";
import AppButton from "../common/app-button.vue";
import Checkbox from "~/components/common/checkbox.vue";
import { Icon } from "@iconify/vue";
import CourierMotorcycle from "~/assets/icons/courier-motorcycle.vue";
import Confetti from "~/assets/icons/confetti.vue";
import AddressAutocompleteOSM from "../common/address-autocomplete-osm.vue";
import { useGetCouriers } from "~/composables/api/auth";
import LoadingIcon from "../common/loading-icon.vue";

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
const authForm = computed({
  get: () => props.authForm,
  set: (val) => emit("update:authForm", val),
});
const authFormIsValid = computed(
  () =>
    authForm.value.business_name !== "" &&
    authForm.value.email !== "" &&
    authForm.value.password !== "" &&
    authForm.value.address !== "",
  authForm.value.phone !== "",
);
const handleAuthSubmit = () => {
  emit("submitAuthForm");
};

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
