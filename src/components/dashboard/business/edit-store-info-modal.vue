<script setup>
import { Icon } from "@iconify/vue";
import { reactive, ref, watch } from "vue";
import { toast } from "vue3-toastify";
import { Form, Field, useForm } from "vee-validate";
import * as yup from "yup";

import AppButton from "~/components/common/app-button.vue";
import AppIcon from "~/components/common/app-icon.vue";
import Modal from "~/components/common/modal.vue";
import SelectInput from "~/components/common/select-input.vue";
import TextAreaInput from "~/components/common/text-area-input.vue";
import TextInput from "~/components/common/text-input.vue";
import { useUpdateStoreDetails } from "~/composables/api/business";
import { INDUSTRY_OPTIONS } from "~/constants/business";
import { useAuthStore } from "~/stores/auth";
import GooglePlacesAutoComplete from "~/components/common/google-places-auto-complete.vue";

const props = defineProps({ modelValue: Boolean, store: Object });
const emit = defineEmits(["update:modelValue", "refresh"]);

const avatar = ref(null);

// Track logo file separately
const logoFile = ref(null);

// Reactive local copy to keep vee-validate values in sync (optional, for legacy support)
let form = reactive({
  store_name: "",
  email: "",
  other_email: "",
  phone1: "",
  instagram: "",
  address: "",
  industry: { label: "", value: "" },
});

watch(
  () => props.store,
  (store) => {
    if (!store) return;

    const industry = INDUSTRY_OPTIONS.value.find((x) => x.value === +store.industry);
    form = reactive({
      store_name: store.store_name || "",
      email: store.email || "",
      other_email: store.other_email || "",
      phone1: store.phone1 || "",
      instagram: store.instagram || "",
      address: store.address || "",
      industry: industry || { label: "", value: "" },
      pickup_location: store.pickup_location || "",
    });

    if (store.logo) avatar.value = store.logo;
  },
  { immediate: true },
);

const onFileChange = (event) => {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = () => {
    avatar.value = reader.result;
    logoFile.value = file;
  };
  reader.readAsDataURL(file);
};

const validationSchema = yup.object({
  store_name: yup.string().required("Store name is required"),
  industry: yup.object({
    label: yup.string().required(),
    value: yup.string().required("Store type is required"),
  }),
  email: yup.string().email("Enter a valid email"),
  other_email: yup.string().email("Enter a valid email").nullable(),
  phone1: yup.string(),
  instagram: yup.string().nullable(),
  address: yup.string(),
  pickup_location: yup.string(),
});

const { mutate: updateStoreDetails, isPending } = useUpdateStoreDetails();
const { updateUserStore } = useAuthStore();

const { values } = useForm();

watch(values, (v) => {
  Object.assign(form, v);
});

const onSubmit = (values) => {
  const formData = new FormData();
  const payload = {
    ...values,
    industry: values.industry.value,
    business_type: values.industry.value,
    store_industry: values.industry.value,
    slug: props.store?.slug,
  };

  Object.entries(payload).forEach(([key, value]) => {
    if (value) formData.append(key, value);
  });

  if (logoFile.value instanceof File) {
    formData.append("logo", logoFile.value);
  }

  updateStoreDetails(
    { id: props.store?.id, payload: formData },
    {
      onSuccess: (data) => {
        updateUserStore(data);
        toast.success("Store details updated!");
        emit("update:modelValue", false);
        emit("refresh");
      },
    },
  );
};
</script>

<template>
  <Modal
    :open="modelValue"
    title="Edit Store Information"
    size="md"
    @update:open="emit('update:modelValue', $event)"
  >
    <Form
      :key="form.store_name"
      v-slot="{ errors }"
      :validation-schema="validationSchema"
      class="flex flex-col gap-4"
      :initial-values="form"
      @submit="onSubmit"
    >
      <!-- Avatar Upload -->
      <span class="text-sm text-brand-400">Upload Logo<span class="text-red-400">*</span></span>
      <div class="flex justify-center">
        <label for="avatar" class="cursor-pointer relative">
          <img v-if="avatar" :src="avatar" class="h-24 w-24 rounded-lg object-cover" />
          <div
            v-else
            class="h-24 w-60 rounded-lg bg-brand-50 border border-brand-200 flex flex-col items-center justify-center text-xs p-3 gap-0.5"
          >
            <Icon icon="meteor-icons:upload-cloud" class="text-brand-500 h-7 w-7" />
            <span class="text-xs text-brand-400">Click to upload or drag & drop</span>
            <span class="text-xs text-brand-300">Max size: (3MB)</span>
          </div>
          <input id="avatar" type="file" accept="image/*" class="hidden" @change="onFileChange" />

          <button
            v-if="avatar"
            type="button"
            class="absolute top-0 right-0 text-error p-0.5 bg-brand-200 rounded-bl-lg rounded-tr-lg"
            @click.prevent="
              avatar = null;
              logoFile = null;
            "
          >
            <AppIcon name="Trash" :size="20" />
          </button>
        </label>
      </div>

      <!-- Store Name -->
      <Field v-slot="{ field, errors: fieldErrors }" name="store_name">
        <TextInput v-bind="field" label="Store Name" readonly required :error="fieldErrors[0]" />
      </Field>

      <!-- Industry -->
      <Field v-slot="{ field, errors: fieldErrors }" name="industry">
        <SelectInput
          v-bind="field"
          :model-value="field.value"
          label="Store Type"
          :options="INDUSTRY_OPTIONS"
          required
          :error="fieldErrors[0]"
          @update:model-value="field.value = $event"
        />
      </Field>

      <!-- Email -->
      <Field v-slot="{ field, errors: fieldErrors }" name="email">
        <TextInput v-bind="field" type="email" label="Store Email" :error="fieldErrors[0]" />
      </Field>

      <!-- Other Email -->
      <Field v-slot="{ field, errors: fieldErrors }" name="other_email">
        <TextInput v-bind="field" type="email" label="Support Email" :error="fieldErrors[0]" />
      </Field>

      <!-- Phone -->
      <Field v-slot="{ field, errors: fieldErrors }" name="phone1">
        <TextInput v-bind="field" type="tel" label="Phone Number" :error="fieldErrors[0]" />
      </Field>

      <!-- Instagram -->
      <Field v-slot="{ field }" name="instagram">
        <TextInput v-bind="field" label="Instagram Handle" placeholder="@username" />
      </Field>

      <!-- Address -->
      <!-- <Field v-slot="{ field, errors: fieldErrors }" name="address"> -->
      <!-- <TextAreaInput v-bind="field" label="Store Address" rows="2" :error="fieldErrors[0]" /> -->
      <GooglePlacesAutoComplete v-model="form.address" label="Store Address" />
      <!-- </Field> -->

      <!-- Pickup Address -->
      <Field v-slot="{ field, errors: fieldErrors }" name="pickup_location">
        <TextAreaInput v-bind="field" label="Pickup Address" rows="2" :error="fieldErrors[0]" />
      </Field>

      <AppButton
        type="submit"
        label="Save Changes"
        :loading="isPending"
        class="w-full"
        :class="{ 'opacity-50 !hover:opacity-50': Object.keys(errors).length }"
      />
    </Form>
  </Modal>
</template>
