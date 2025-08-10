<script setup>
import { ref, watch } from "vue";
import AlertBox from "~/components/common/alert-box.vue";
import AppButton from "~/components/common/app-button.vue";
import RadioGroup from "~/components/common/radio-group.vue";
import SelectInput from "~/components/common/select-input.vue";
import TextInput from "~/components/common/text-input.vue";
import {
  ORDER_CHANNELS,
  ORDER_SHIPPING_COMPANIES,
  SAMPLE_SHIPPING_RATES_RESPONSE,
} from "~/constants/orders";
import { useOnboardingStore } from "~/stores/onboarding";
import RadioOptions from "~/components/common/radio-options.vue";
import shipBubbleLogo from "~/assets/images/shipbubble-logo.png";
import AppIcon from "~/components/common/app-icon.vue";
import { formatNaira } from "~/utilities/formatNaira";
import { useGetShippingRates } from "~/composables/api/sales/orders";
import { toast } from "vue3-toastify";
import GooglePlacesAutoComplete from "~/components/common/google-places-auto-complete.vue";

const onboardingStore = useOnboardingStore();

const props = defineProps({
  modelValue: Object,
  loading: Boolean,
  totalAmount: Number,
  totalProductAmount: Number,
  totalItemsQuantity: Number,
  selectedItemsSku: Array,
  customer: Object,
});
const emit = defineEmits(["update:modelValue", "submit", "prev"]);

const form = ref({
  ...props.modelValue,
  customer_name: "",
  customer_email: "",
  customer_phone: "",
});
watch(form, (newVal) => emit("update:modelValue", newVal), { deep: true });

const shippingRateErrors = ref({ email: "", phone: "", address: "" });

const shipBubbleRates = ref({ couriers: [] });
const delivery_address = ref(props.modelValue.shipping_address || "");

watch(
  () => form.value.shipping_address,
  (newVal) => {
    if (newVal && newVal !== delivery_address.value) {
      delivery_address.value = newVal;
    }
  },
  { immediate: true },
);

watch(
  () => props.customer,
  (val) => {
    if (val) {
      form.value.customer_email = val.email || "";
      form.value.customer_name = (val.first_name + " " + val.last_name).trim();
      form.value.customer_phone = val.phone || "";
    }
  },
  { immediate: true },
);

watch(
  () => form.value.shipping_mode,
  (val) => {
    if (!val) {
      form.value.shipping_price = null;
      form.value.shipping_company = null;
    }
  },
);

const handleSubmit = () => {
  if (
    form.value.shipping_mode &&
    form.value.shipping_provider === "shipbubble" &&
    !form.value.shipping_courier
  ) {
    toast.error("Please select a shipbubble courier or switch to manual shipping.");
    return;
  }
  emit("submit");
  onboardingStore.toggleCreateFirstOrder(false);
};

const { mutate: getShippingRates, isPending: isGettingRates } = useGetShippingRates();

const fetchShippingRates = () => {
  const { customer_email, customer_phone } = form.value;
  if (!customer_phone) {
    shippingRateErrors.value.phone = "Customer phone number is required";
    return;
  }
  if (!customer_email) {
    shippingRateErrors.value.email = "Customer email is required";
    return;
  }
  if (!form.value.shipping_address) {
    shippingRateErrors.value.address = "Full shipping address is required";
    return;
  }

  shippingRateErrors.value = { email: "", phone: "", address: "" };

  const sku_data = Object.fromEntries(
    props.selectedItemsSku.map((item) => [item.skuId, item.selectedQty]),
  );

  getShippingRates(
    {
      delivery_address: form.value.shipping_address,
      sku_data,
      customer_email: form.value.customer_email,
      customer_phone: form.value.customer_phone,
      customer_name: form.value.customer_name,
    },
    {
      onSuccess: (res) => {
        if (res?.rates?.couriers?.length) {
          shipBubbleRates.value = res?.rates;
        } else {
          shipBubbleRates.value = SAMPLE_SHIPPING_RATES_RESPONSE.rates;
          console.log("NO SHIPPPING", shipBubbleRates.value);
          form.value.shipping_rate_token = SAMPLE_SHIPPING_RATES_RESPONSE.rates.request_token;
          shippingRateErrors.value.address =
            "No shipping rates found for the provided address. Please check the address and try again.";
        }
      },
      onError: (error) => {
        const err = error?.response?.data?.error || "Error fetching shipping rates";
        shippingRateErrors.value.address = err;
      },
    },
  );
};

// disable shipbubble if not in local environment
const isMyLocal =
  window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1";
</script>

<template>
  <form @submit.prevent="handleSubmit">
    <AlertBox label="Almost There" text="Next, provide the delivery method and shipping address." />

    <div class="bg-brand-50 border border-brand-200 rounded-lg p-2.5 px-3 mt-4 space-y-3">
      <h4 class="text-sm font-semibold border-b border-brand-200 pb-2">Order Details</h4>
      <div class="grid grid-cols-2 gap-1">
        <SelectInput
          v-model="form.channel"
          dense
          label="Order Channel"
          :options="ORDER_CHANNELS"
          required
        />
        <TextInput
          v-model="form.order_date"
          type="date"
          dense
          label="Order date"
          required
          :max="new Date().toISOString().slice(0, 10)"
        />
      </div>
    </div>

    <div class="bg-brand-50 border border-brand-200 rounded-lg p-2.5 px-3 mt-4 space-y-3">
      <h4 class="text-sm font-semibold border-b border-brand-200 pb-2">Delivery Details</h4>
      <RadioGroup
        v-model="form.status"
        label="Has the product been delivered?"
        dense
        :options="[
          { label: 'Yes', value: 1 },
          { label: 'No', value: 0 },
        ]"
      />

      <RadioGroup
        v-model="form.shipping_mode"
        :label="`How ${form.status ? 'was it' : 'will it be'} delivered?`"
        dense
        :options="[
          { label: 'Delivery', value: true },
          { label: 'Pick-up', value: false },
        ]"
      />

      <template v-if="form.shipping_mode">
        <RadioGroup
          v-model="form.shipping_owner"
          label="Include dispatch fee in customer bill?"
          dense
          :options="[
            { label: 'Yes', value: 1 },
            { label: 'No', value: 0 },
          ]"
        />

        <RadioOptions
          v-if="form.shipping_owner"
          v-model="form.shipping_provider"
          name="shipping_provider"
          :options="[{ value: 'shipbubble', disabled: !isMyLocal }, { value: 'manual' }]"
        >
          <template #shipbubble-label>
            <p class="font-semibold text-brand-500">Automatic</p>
          </template>

          <template #shipbubble-description>
            <div class="flex items-center gap-1">
              <p class="text-[9px]">Powered by</p>
              <img :src="shipBubbleLogo" alt="ship bubble logo" class="h-2.5" />
            </div>
          </template>

          <template #manual-label>
            <p class="font-semibold text-brand-500">Manual</p>
          </template>

          <template #manual-description>
            <p class="text-brand-400">GIG, Bolt, Gokada, etc</p>
          </template>
        </RadioOptions>

        <div v-if="form.shipping_provider === 'shipbubble'" class="bg-white rounded-lg p-2 border">
          <div class="space-y-3 mb-3">
            <TextInput
              v-model="form.customer_phone"
              dense
              type="tel"
              label="Customer Phone"
              required
              :error="shippingRateErrors.phone"
              @change="shippingRateErrors.phone = ''"
            />

            <TextInput
              v-model="form.customer_email"
              dense
              type="email"
              label="Customer Email"
              required
              :error="shippingRateErrors.email"
              @change="shippingRateErrors.email = ''"
            />
          </div>
          <div class="mb-3">
            <GooglePlacesAutoComplete
              v-model="delivery_address"
              label="Delivery Address"
              placeholder="Enter your address..."
              :required="true"
              dense
              :error="shippingRateErrors.address"
              @selected="
                (item) => {
                  form.shipping_address = item.description;
                  shippingRateErrors.address = '';
                }
              "
            />
          </div>
          <div class="flex justify-end">
            <AppButton
              label="Fetch Rates"
              small
              variant="tonal"
              class="w-48"
              :loading="isGettingRates"
              @click="fetchShippingRates"
            />
          </div>

          <!-- Shipbubble couriers selection -->
          <div v-if="shipBubbleRates.couriers?.length || form.shipping_courier" class="mt-6">
            <p class="text-xs text-brand-400 mb-2">Select your preffered courier</p>
            <div
              v-for="item in shipBubbleRates.couriers?.length
                ? shipBubbleRates.couriers
                : [form.shipping_courier]"
              :key="item.courier_id"
              class="flex items-center gap-2 mb-2 bg-white border border-brand-200 p-2 rounded-lg cursor-pointer"
              :class="{
                '!bg-brand-50 border-brand-500': form.shipping_courier === item,
              }"
              @click="
                () => {
                  form.shipping_courier = item;
                  form.shipping_price = item.total_amount || item.total;
                  form.shipping_company = item.courier_name;
                }
              "
            >
              <img
                v-if="item.courier_image"
                :src="item.courier_image"
                alt="Courier Logo"
                class="h-10 w-10 rounded-lg border border-brand-200 bg-white"
              />
              <span
                v-else
                class="h-10 w-10 rounded-lg flex items-center justify-center border border-brand-200"
              >
                <AppIcon name="Box1" />
              </span>
              <div class="text-sm flex-1">
                <h5 class="text-gray-900">{{ item.courier_name }}</h5>
                <span class="flex text-gray-400 items-center gap-1 text-xs">
                  <AppIcon
                    name="Star1"
                    :type="item.ratings === 5 ? 'bold' : item.ratings > 2 ? 'bulk' : 'linear'"
                    size="14"
                    class="text-brand-500"
                  />
                  {{ item.ratings }} ({{ item.votes }} {{ item.votes > 1 ? "reviews" : "review" }})
                </span>
              </div>
              <span class="text-sm font-medium">
                {{ formatNaira(item.total_amount || item.total, true) }}
              </span>
            </div>
          </div>

          <div class="text-xs bg-error/10 border-y border-error text-black p-2 text-center mt-6">
            Provided by
            <img
              :src="shipBubbleLogo"
              alt="Shipbubble"
              class="h-4 inline-block align-middle ml-1"
            />
          </div>
        </div>

        <div
          v-if="form.shipping_owner && form.shipping_provider === 'manual'"
          class="grid grid-cols-2 gap-1"
        >
          <SelectInput
            v-model="form.shipping_company"
            dense
            label="Dispatch company"
            :options="ORDER_SHIPPING_COMPANIES"
            required
            menu-direction="up"
          />
          <TextInput
            v-model.number="form.shipping_price"
            type="number"
            dense
            label="Delivery fee"
            required
          />
        </div>
      </template>
    </div>

    <div class="py-8" />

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
          type="submit"
          label="Next: Payment Details"
          icon="bi:arrow-right"
          :loading="loading"
          class="w-2/3 flex-row-reverse"
        />
      </div>
    </div>
  </form>
</template>
