<script setup>
import { ref, watch, computed, onMounted, reactive } from "vue";
import { useRouter, useRoute } from "vue-router";
import { toast } from "vue3-toastify";
import AppButton from "~/components/common/app-button.vue";
import TextInput from "~/components/common/text-input.vue";
import { useAuthStore } from "~/stores/auth";
import StepperWizard from "~/components/common/stepper-wizard.vue";
import {
  useCreateBankAccount,
  useGetSupportedBanks,
  useResolveBankAccount,
} from "~/composables/api/business";
import SelectField from "~/components/common/select-field.vue";
import AppIcon from "~/components/common/app-icon.vue";
import { Icon } from "@iconify/vue";
import KycModal from "~/components/setup-website/kyc-modal.vue";
import Checkbox from "~/components/common/checkbox.vue";
import ConfigurePickup from "~/components/setup-website/configure-pickup.vue";
import ConfigureDelivery from "~/components/setup-website/configure-delivery.vue";
import ShipbubbleAccountSetup from "~/components/setup-website/shipbubble-account-setup.vue";
import { useUpdateStoreDetails } from "~/composables/api/business";
import {
  useGetShippingProfile,
  useSetupShippingProfile,
  useUpdateKycInfo,
  useUpdateShippingProfile,
} from "~/composables/api/auth";
import Chip from "~/components/common/chip.vue";
import LoadingIcon from "~/components/common/loading-icon.vue";

const authStore = useAuthStore();
const router = useRouter();
const route = useRoute();

// Bank Form (step 1)
const bankAccountForm = ref({
  account_number: "",
  bank_code: { label: "", value: "" },
  account_name: "",
});

const errormsg = ref("");

const { data: banks = [] } = useGetSupportedBanks();
const supportedBanks = computed(
  () => banks.value?.map((x) => ({ label: x.name, value: x.code })) || [],
);

const { mutate: resolveAccount, isPending: isResolving } = useResolveBankAccount();

watch(
  () => bankAccountForm.value.account_number,
  (newV) => {
    if (bankAccountForm.value.bank_code.value && newV?.length === 10) {
      resolveAccount(
        {
          account_number: newV,
          bank_code: bankAccountForm.value.bank_code.value,
        },
        {
          onSuccess: (res) => {
            if (res.data.account_name) {
              bankAccountForm.value.account_name = res.data.account_name;
              errormsg.value = "";
            } else {
              errormsg.value = "No account name found.";
              bankAccountForm.value.account_name = "";
            }
          },
          onError: () => {
            errormsg.value = "Invalid account details. Please check.";
            bankAccountForm.value.account_name = "";
          },
        },
      );
    } else {
      errormsg.value = "Account number must be 10 digits.";
      bankAccountForm.value.account_name = "";
    }
  },
);

watch(
  () => bankAccountForm.value.bank_code,
  () => {
    bankAccountForm.value.account_name = "";
    bankAccountForm.value.account_number = "";
    errormsg.value = "";
  },
  { deep: true },
);

const { mutate: createBankAccount, isPending: isCreatingBankAccount } = useCreateBankAccount();

const onSubmitBankDetails = () => {
  const payload = {
    ...bankAccountForm.value,
    bank_code: bankAccountForm.value.bank_code.value,
    bank_name: bankAccountForm.value.bank_code.label,
  };
  createBankAccount(payload, {
    onSuccess: () => {
      toast.success("Bank account details saved!");
      authStore.updateHasSettlementAccount(true);
      currentStep.value = 1;
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || "Failed to save bank account details.");
    },
  });
};

// -------------------- shipping (step 2) -------------------------------
const { mutate: updateStoreDetails, isPending: isHandlingPickup } = useUpdateStoreDetails();
const { mutate: setupShippingProfile, isPending: isSettingUpShipping } = useSetupShippingProfile();
const { mutate: updateShippingProfile, isPending: isUpatingShippingProfile } =
  useUpdateShippingProfile();
const { data: shippingProfileData, isPending: isGettingShippingProfileData } =
  useGetShippingProfile();
const { updateUserStore, user } = useAuthStore();
const showShipBubbleScreens = ref(false);
const shipBubbleStep = ref(1);
const pickupForm = reactive({
  address: "",
  city: "",
  state: "",
});
const shippingOptions = ref([
  {
    icon: "Shop",
    title: "Pick up",
    value: "pick-up",
    text: "Buyers can pick up their orders from a pick up location.",
  },
  {
    icon: "TruckFast",
    title: "Delivery",
    value: "delivery",
    text: "Buyers will have their items delivered to a preferred location",
  },
]);
const pickupIsVisible = ref(false);
const deliveryIsVisible = ref(false);
const isShippingProfileActive = ref(false);
const shipbubbleAuthForm = reactive({
  business_name: "",
  email: "",
  password: "",
  address: "",
  phone: "",
});
const courierOptions = ref(
  shippingProfileData.value?.preferred_couriers
    ? [...shippingProfileData.value.preferred_couriers]
    : [],
);
const selectedOptions = ref([]);

onMounted(() => {
  if (user?.store?.pickup_location && user.store.pickup_location !== "") {
    selectedOptions.value.push("pick-up");
    const parts = user.store.pickup_location.split(",").map((x) => x.trim());
    if (parts.length === 4) {
      pickupForm.address = parts.slice(0, 2).join(", ");
      pickupForm.city = parts[2];
      pickupForm.state = parts[3];
    } else if (parts.length === 3) {
      pickupForm.address = parts[0];
      pickupForm.city = parts[1];
      pickupForm.state = parts[2];
    } else {
      pickupForm.address = user.store.pickup_location;
    }
  }
  if (shippingProfileData.value?.preferred_couriers) {
    courierOptions.value = [...shippingProfileData.value.preferred_couriers];
  }
});

watch(
  () => shippingProfileData.value?.is_active,
  (isActive) => {
    if (isActive) {
      shipBubbleStep.value = 2;
      selectedOptions.value.push("delivery");
      isShippingProfileActive.value = true;
    }
  },
);

const toggleOption = (value) => {
  if (selectedOptions.value.includes(value)) {
    selectedOptions.value = selectedOptions.value.filter((v) => v !== value);
  } else {
    selectedOptions.value.push(value);
  }
};
const isSelected = (value) => selectedOptions.value.includes(value);
const deliveryIsSetup = computed(
  () =>
    (courierOptions.value.length &&
      shipbubbleAuthForm.email !== "" &&
      shipbubbleAuthForm.business_name !== "" &&
      shipbubbleAuthForm.address !== "" &&
      shipbubbleAuthForm.password !== "" &&
      shipbubbleAuthForm.phone !== "") ||
    shippingProfileData.value?.is_active,
);
const pickupIsSetup = computed(
  () =>
    (pickupForm.address !== "" && pickupForm.city !== "" && pickupForm.state !== "") ||
    (user?.store?.pickup_location && user.store.pickup_location !== ""),
);
const isConfigured = (value) => {
  if (value === "delivery") return deliveryIsSetup.value;
  if (value === "pick-up") return pickupIsSetup.value;
  return false;
};
const configure = (value) => {
  if (value === "pick-up") {
    pickupIsVisible.value = true;
  } else if (value === "delivery") {
    if (isShippingProfileActive.value) {
      showShipBubbleScreens.value = true;
    } else {
      deliveryIsVisible.value = true;
    }
  }
};

const handlePickupInfo = () => {
  const payload = {
    slug: user?.store?.slug,
    store_name: user?.store?.store_name,
    store_industry: user?.store?.industry ? user?.store?.industry : "7",
    pickup_location: pickupForm.address + ", " + pickupForm.city + ", " + pickupForm.state,
  };
  updateStoreDetails(
    { id: user?.store?.id, payload, noImage: true },
    {
      onSuccess: (data) => {
        updateUserStore(data);
        toast.success("Pickup info configured!");
        pickupIsVisible.value = false;
      },
      onError: (error) => {
        toast.error(error?.response?.data?.message || "Failed to configure pickup info.");
      },
    },
  );
};

const handleSetupShippingProfile = () => {
  const payload = {
    store_name: shipbubbleAuthForm.business_name,
    store_address: shipbubbleAuthForm.address.display_name || shipbubbleAuthForm.address,
    email: shipbubbleAuthForm.email,
    password: shipbubbleAuthForm.password,
    phone: shipbubbleAuthForm.phone,
    // preferred_couriers: [1, 2, 3],
  };
  setupShippingProfile(payload, {
    onSuccess: () => {
      shipBubbleStep.value = 2;
    },
  });
};

const handleCouriersSubmit = () => {
  const payload = {
    preferred_courier_ids: courierOptions.value,
  };
  updateShippingProfile(payload, {
    onSuccess: () => {
      shipBubbleStep.value = 3;
      setTimeout(() => {
        showShipBubbleScreens.value = false;
      }, 3000);
    },
  });
};

// --- Sync showShipbubbleScreens with route query ---
onMounted(() => {
  const shipbubbleParam = route.query.shipbubble;
  showShipBubbleScreens.value = shipbubbleParam === "true";
});

watch(showShipBubbleScreens, (val) => {
  router.replace({
    query: {
      ...route.query,
      shipbubble: val ? "true" : undefined,
    },
  });
});

watch(
  () => route.query.shipbubble,
  (val) => {
    showShipBubbleScreens.value = val === "true";
  },
);

// ------------------------------- kyc verification (step 3)------------------------------
const { mutate: updateKycInfo, isPending: isUpdatingKycInfo } = useUpdateKycInfo();
const openKycModal = ref(false);
const selectedDocument = ref("");
const activeId = ref(1);
const kycForm = reactive({
  photo_id: null,
  nin: "",
  bvn: "",
});

const bvnError = computed(() => {
  const bvn = kycForm.bvn;
  if (!bvn) return "BVN is required";
  if (bvn.length !== 11) return "BVN must be exactly 11 digits";
  return "";
});

const selectDocument = (document) => {
  selectedDocument.value = document.title;
  activeId.value = document.id;
  openKycModal.value = true;
};

const cards = ref([
  {
    id: 1,
    icon: "solar:shop-bold-duotone",
    submitted: false,
    title: "Driver's License",
  },
  {
    id: 2,
    icon: "solar:shop-bold-duotone",
    submitted: false,
    title: "Permanent voter's card (PVC)",
  },
  {
    id: 3,
    icon: "solar:shop-bold-duotone",
    submitted: false,
    title: "International Passport",
  },
]);

const handleKycSubmitted = (id) => {
  cards.value.forEach((card) => {
    card.submitted = card.id === id;
  });
  openKycModal.value = false;
};

const handleSubmitKyc = () => {
  const formData = new FormData();
  Object.entries(kycForm).forEach(([key, value]) => {
    if (value) formData.append(key, value);
  });

  updateKycInfo(formData, {
    onSuccess: () => {
      toast.success("KYC info submitted successfully!");
      router.push("/dashboard/website-setup-complete");
    },
    onError: () => {
      toast.error("Failed to submit KYC info. Please try again.");
    },
  });
};

const cancelSetup = () => {
  router.push("/dashboard/sales/orders");
};

const currentStep = ref(0);
const maxSteps = 2; // Total steps = 3 (0, 1 and 2)
// --- Step Query Sync on Load ---
onMounted(() => {
  const stepParam = parseInt(route.query.step);
  if (isNaN(stepParam) || stepParam < 1 || stepParam > maxSteps + 1) {
    router.replace({ query: { ...route.query, step: "1" } });
    currentStep.value = 0;
  } else {
    currentStep.value = stepParam - 1;
  }
});
// --- Keep query param in sync with currentStep ---
watch(currentStep, (newVal) => {
  const step = newVal + 1;
  if (route.query.step !== String(step)) {
    router.replace({ query: { ...route.query, step: String(step) } });
  }
});
// --- Watch route query for browser back/forward ---
watch(
  () => route.query.step,
  (newVal) => {
    const stepNum = parseInt(newVal);
    if (!isNaN(stepNum) && stepNum >= 1 && stepNum <= maxSteps + 1) {
      currentStep.value = stepNum - 1;
    }
  },
);
</script>

<template>
  <div>
    <div class="border-b border-brand-200 flex justify-between mb-5">
      <h3 class="text-brand-600 text-lg font-semibold pb-3">Website Setup</h3>
      <AppIcon name="CloseCircle" class="text-brand-400 cursor-pointer" @click="cancelSetup" />
    </div>
    <StepperWizard v-model="currentStep" :steps="[1, 2, 3]">
      <template #default="{ step }">
        <div v-if="step === 0">
          <h3 class="text-2xl font-semibold text-brand-600 mb-1">Add your bank details</h3>
          <p class="text-brand-600 text-sm mb-4">
            Payments from your website will be settled here.
          </p>
          <form class="flex flex-col gap-4" @submit.prevent="onSubmitBankDetails">
            <SelectField
              v-model="bankAccountForm.bank_code"
              label="Select Bank"
              :options="supportedBanks"
              required
              placeholder="Select your bank"
            />
            <div>
              <TextInput
                v-model="bankAccountForm.account_number"
                label="Account Number"
                required
                placeholder="e.g. 0123456789"
                :append-icon="bankAccountForm.account_name && 'solar:check-circle-bold-duotone'"
              />
              <p
                v-if="errormsg || bankAccountForm.account_name || isResolving"
                :class="[
                  'text-xs mt-1.5 font-medium',
                  isResolving ? 'text-brand-300' : errormsg ? 'text-error' : 'text-brand-500',
                ]"
              >
                {{ isResolving ? "Validating..." : errormsg || bankAccountForm.account_name }}
              </p>
            </div>
            <div class="rounded-md bg-white p-3">
              <Chip label="Note" variant="warning" />
              <p class="mt-2">
                There is a processing fee of <span class="font-bold">1.5% and 1.5% +100</span> for
                transactions below and over <span class="font-bold">N2000</span> respectively.
              </p>
            </div>
            <div class="absolute bottom-0 left-0 right-0 p-3">
              <AppButton
                type="submit"
                label="Go to Delivery"
                :loading="isCreatingBankAccount"
                class="w-full"
              />
            </div>
          </form>
        </div>

        <div v-if="step === 1">
          <h3 class="text-2xl font-semibold text-brand-600 mb-1">Setup your delivery options</h3>
          <p class="text-brand-600 text-sm mb-4">How will you deliver orders?</p>

          <div v-if="isGettingShippingProfileData" class="flex items-center justify-center">
            <LoadingIcon />
          </div>

          <div v-else class="flex flex-col">
            <div class="space-y-4">
              <div
                v-for="option in shippingOptions"
                :key="option.value"
                class="rounded-md border transition-all overflow-hidden"
                :class="[
                  isSelected(option.value) && isConfigured(option.value)
                    ? 'border-brand-500'
                    : isSelected(option.value)
                      ? 'border-tigersEye'
                      : isConfigured(option.value)
                        ? 'border-brand-500'
                        : 'border-brand-200',
                ]"
              >
                <div
                  class="p-4 cursor-pointer"
                  :class="isSelected(option.value) ? 'rounded-t-md bg-tigersEye/5' : 'rounded-md'"
                  @click="toggleOption(option.value)"
                >
                  <Checkbox
                    :model-value="isSelected(option.value)"
                    class="flex items-start justify-between space-x-3"
                    check-position="right"
                    @update:model-value="toggleOption(option.value)"
                  >
                    <template #default>
                      <div
                        class="border rounded-md p-1 bg-white w-7 h-7 flex justify-center items-center mb-2"
                      >
                        <AppIcon :name="option.icon" size="20" />
                      </div>
                      <div>
                        <p class="font-medium text-sm text-brand-600">{{ option.title }}</p>
                        <p class="text-xs text-brand-300 mt-1">{{ option.text }}</p>
                      </div>
                    </template>
                  </Checkbox>
                </div>

                <button
                  v-if="isSelected(option.value)"
                  class="w-full text-xs py-2 px-4 font-medium rounded-b-md flex items-center justify-center gap-1"
                  :class="[
                    isSelected(option.value) && isConfigured(option.value)
                      ? 'bg-brand-500 text-white'
                      : 'bg-tigersEye text-white',
                  ]"
                  @click="configure(option.value)"
                >
                  {{
                    isConfigured(option.value)
                      ? option.value === "delivery"
                        ? "Courier preferences"
                        : "Pickup settings"
                      : `Configure ${option.title}`
                  }}
                  <AppIcon name="ArrowRight2" type="linear" size="16" />
                </button>
              </div>
            </div>
            <div class="flex gap-3 absolute bottom-0 left-0 right-0 p-4">
              <!-- <AppButton label="Back" variant="outlined" class="w-2/5" @click="currentStep--" /> -->
              <AppButton
                label="Next"
                class="w-full"
                :disabled="
                  selectedOptions.length === 0 || selectedOptions.some((opt) => !isConfigured(opt))
                "
                @click="currentStep++"
              />
            </div>
          </div>
        </div>

        <div v-if="step === 2">
          <h3 class="text-2xl font-semibold text-brand-600 mb-1">Complete your KYC</h3>
          <p class="text-brand-400 text-sm mb-4">
            Provide us with a means of identification e.g Driver’s license, PVC, international
            Passport
          </p>

          <p class="mb-2 text-brand-300 text-sm">Select one of these</p>

          <div
            v-for="doc in cards"
            :key="doc.id"
            class="border border-brand-200 flex p-4 cursor-pointer justify-between rounded-md mb-2"
            @click="
              () => {
                selectDocument(doc);
              }
            "
          >
            <div class="flex gap-3 items-center">
              <div class="border rounded-md flex justify-center items-center p-1">
                <component
                  :is="doc.icon?.includes(':') ? Icon : AppIcon"
                  v-if="doc.icon"
                  :icon="doc.icon"
                  :name="doc.icon"
                  :size="20"
                  class="text-brand-300 h-5 w-5 group-hover:text-brand-500"
                />
              </div>
              <p class="text-brand-400 text-sm">{{ doc.title }}</p>
            </div>

            <div class="flex justify-center items-center">
              <AppIcon v-if="!doc.submitted" name="ArrowRight" class="text-brand-300" />
              <AppIcon v-if="doc.submitted" name="TickCircle" class="text-brand-500" />
            </div>
          </div>

          <TextInput
            v-model="kycForm.bvn"
            label="Add BVN"
            placeholder="e.g 478884878892768474"
            class="mt-4 pt-4 border-t-2 border-brand-200"
            maxlength="11"
            :error="bvnError"
            required
            @input="kycForm.bvn = kycForm.bvn.slice(0, 11)"
          />

          <div class="flex gap-3 absolute bottom-0 left-0 right-0 p-4">
            <AppButton
              label="Next"
              class="w-full"
              :loading="isUpdatingKycInfo"
              @click="handleSubmitKyc"
            />
          </div>
        </div>
      </template>
    </StepperWizard>

    <!-- Modals -->
    <KycModal
      v-model="openKycModal"
      v-model:form="kycForm"
      :active-id="activeId"
      :document="selectedDocument"
      @submitted="handleKycSubmitted"
    />
    <ConfigurePickup
      v-model="pickupIsVisible"
      v-model:form="pickupForm"
      :loading="isHandlingPickup"
      @submit="handlePickupInfo"
    />
    <ConfigureDelivery
      v-model="deliveryIsVisible"
      :is-shipping-profile-active="isShippingProfileActive"
      @submit="showShipBubbleScreens = true"
    />

    <!-- overlays -->
    <ShipbubbleAccountSetup
      v-if="showShipBubbleScreens"
      v-model:auth-form="shipbubbleAuthForm"
      v-model:courier-options="courierOptions"
      class="z-50"
      :current-step="shipBubbleStep"
      :loading="isSettingUpShipping || isUpatingShippingProfile"
      @submit-auth-form="handleSetupShippingProfile"
      @submit-couriers="handleCouriersSubmit"
      @close="showShipBubbleScreens = false"
    />
  </div>
</template>
