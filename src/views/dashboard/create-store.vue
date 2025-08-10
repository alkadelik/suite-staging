<script setup>
import { reactive, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { toast } from "vue3-toastify";

import AppButton from "~/components/common/app-button.vue";
import SelectInput from "~/components/common/select-input.vue";
import TextInput from "~/components/common/text-input.vue";
import Chip from "~/components/common/chip.vue";

import { useCreateStoreApi } from "~/composables/api/business";
import { INDUSTRY_OPTIONS } from "~/constants/business";
import { useAuthStore } from "~/stores/auth";
import { slugify } from "~/utilities/validations";

const router = useRouter();
const authStore = useAuthStore();

const form = ref({
  store_name: "",
  store_industry: { label: "", value: "" },
  slug: "",
});

let fieldErrors = reactive({});

watch(
  () => form.value.store_name,
  (newVal) => {
    if (newVal) {
      form.value.slug = slugify(newVal);
      fieldErrors.store_name = null;
    }
  },
);

watch(
  () => form.value.slug,
  (newVal) => {
    if (newVal) {
      const clean = slugify(newVal);
      if (clean !== newVal) {
        form.value.slug = clean;
      }
      fieldErrors.slug = null;
    }
  },
);

watch(
  () => form.value.store_industry,
  () => {
    fieldErrors.store_industry = null;
  },
);

const { mutate: createStore, isPending } = useCreateStoreApi();

const onCreateStore = () => {
  fieldErrors = {}; // clear previous errors

  createStore(
    {
      store_name: form.value.store_name,
      store_industry: form.value.industry?.value,
      slug: form.value.slug,
    },
    {
      onSuccess: (res) => {
        toast.success("Store created successfully");
        authStore.updateUserStore(res.data);
        router.push("/dashboard/store-created");
      },
      onError: (error) => {
        const responseErrors = error?.response?.data;

        if (responseErrors && typeof responseErrors === "object") {
          fieldErrors = responseErrors;

          const messages = Object.entries(responseErrors).map(([key, value]) => {
            const normalized = Array.isArray(value) ? value.join(", ") : value;
            return `${key.charAt(0).toUpperCase() + key.slice(1)}: ${normalized}`;
          });

          if (messages.length > 0) {
            toast.error(messages[0]);
          }
        }
      },
    },
  );
};
</script>

<template>
  <div class="py-8">
    <Chip variant="success" dense label="Last Step 🥳" />
    <h3 class="text-3xl font-semibold text-brand-600 my-4">Create your store</h3>

    <form class="flex flex-col gap-6" @submit.prevent="onCreateStore">
      <TextInput
        v-model="form.store_name"
        label="Store Name"
        placeholder="e.g. solesnshades, smileng"
        :error="fieldErrors.store_name?.[0]"
        tooltip-text="This is the name your customers will see. You can change it anytime."
        required
      />

      <div>
        <TextInput v-model="form.slug" label="Store Slug" :error="fieldErrors.slug?.[0]" required />
        <p class="text-xs mt-1.5 font-medium text-brand-300">
          https://shop.leyyow.com/
          <span class="text-brand-500 font-semibold">
            {{ form.slug || "[SLUG]" }}
          </span>
        </p>
      </div>

      <SelectInput
        v-model="form.industry"
        label="Industry"
        :options="INDUSTRY_OPTIONS"
        placeholder="e.g. Gadgets, food, skincare, etc"
        :error="fieldErrors.industry?.[0]"
        required
      />

      <AppButton type="submit" :loading="isPending" label="Create Store" class="w-full" />
    </form>
  </div>
</template>
