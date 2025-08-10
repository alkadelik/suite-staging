import { ref } from "vue";

export const INDUSTRY_OPTIONS = ref([]);

export const updateStoreIndustryOptions = (options) => {
  INDUSTRY_OPTIONS.value.splice(
    0,
    INDUSTRY_OPTIONS.value.length,
    ...options.map((option) => ({
      label: option.name,
      value: option.id,
    })),
  );
};

export const COUNTRIES = [{ label: "Nigeria", value: "Nigeria" }];

export const CURRENCIES = [{ label: "Naira", value: "NGN" }];
