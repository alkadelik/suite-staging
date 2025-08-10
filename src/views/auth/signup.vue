<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import { toast } from "vue3-toastify";
import AppButton from "~/components/common/app-button.vue";
import TextInput from "~/components/common/text-input.vue";
import PasswordStrength from "~/components/others/password-strength.vue";
import { useRegisterApi } from "~/composables/api/auth";
import { useAuthStore } from "~/stores/auth";
import { Form, Field } from "vee-validate";
import * as yup from "yup";
import { onInvalidSubmit } from "~/utilities/validations";
import { passwordSchema } from "~/utilities/validationSchemas";

const { mutate: signupFn, isPending: loading } = useRegisterApi();
const authStore = useAuthStore();
const router = useRouter();

// Validation schema using yup
const validationSchema = yup.object().shape({
  first_name: yup.string().required("First name is required"),
  last_name: yup.string(),
  email: yup.string().email("Enter a valid email address").required("Email is required"),
  password: passwordSchema,
  confirm_password: yup
    .string()
    .oneOf([yup.ref("password")], "Passwords do not match")
    .required("Please confirm your password"),
});

const currentPassword = ref("");

const onSubmit = (values) => {
  signupFn(values, {
    onSuccess: (response) => {
      const { data } = response;

      const { tokens, user } = data;
      authStore.setAuth(tokens.access, tokens.refresh, user);
      authStore.setUserEmail(values.email);
      toast.success("Registration successful");
      router.push("/auth/confirm-email");
    },
  });
};
</script>

<template>
  <div>
    <div class="mb-4">
      <h1 class="font-medium text-brand-600 text-2xl">Business growth lives here</h1>
      <p class="text-sm text-brand-400">
        Seamlessly Track Sales, Monitor Expenses, and Cultivate Customer Relationships
      </p>
    </div>

    <h3 class="text-lg font-medium text-brand-600 mb-2">Create Your Account</h3>

    <Form
      v-slot="{ errors }"
      :validation-schema="validationSchema"
      @submit="onSubmit"
      @invalid-submit="onInvalidSubmit"
    >
      <div class="flex flex-col gap-4">
        <div class="grid grid-cols-2 gap-3">
          <Field v-slot="{ field, errors: fieldErrors }" name="first_name" validate-on-model-update>
            <TextInput
              v-bind="field"
              label="First Name"
              placeholder="e.g. John"
              name="first_name"
              required
              :error="fieldErrors[0]"
            />
          </Field>

          <Field v-slot="{ field, errors: fieldErrors }" name="last_name" validate-on-model-update>
            <TextInput
              v-bind="field"
              label="Last Name"
              placeholder="e.g. Doe"
              name="last_name"
              :error="fieldErrors[0]"
            />
          </Field>
        </div>

        <Field v-slot="{ field, errors: fieldErrors }" name="email" validate-on-model-update>
          <TextInput
            v-bind="field"
            type="email"
            label="Email"
            placeholder="example@gmail.com"
            name="email"
            required
            :error="fieldErrors[0]"
          />
        </Field>

        <Field
          v-slot="{ field, errors: fieldErrors, value }"
          name="password"
          validate-on-model-update
        >
          <div>
            <TextInput
              v-bind="field"
              type="password"
              label="Password"
              placeholder="Enter password"
              name="password"
              required
              :error="fieldErrors[0]"
              @update:model-value="currentPassword = $event"
            />
            <PasswordStrength :model-value="value" />
          </div>
        </Field>

        <Field
          v-slot="{ field, errors: fieldErrors }"
          name="confirm_password"
          validate-on-model-update
        >
          <TextInput
            v-bind="field"
            type="password"
            label="Confirm Password"
            placeholder="Re-enter password"
            name="confirm_password"
            required
            :error="fieldErrors[0]"
          />
        </Field>

        <AppButton
          type="submit"
          :loading="loading"
          label="Sign Up"
          class="w-full"
          :disabled="loading || Object.keys(errors).length > 0"
        />
      </div>
    </Form>

    <div class="mt-5 pb-4">
      <p class="text-sm font-normal text-center text-gray-500">
        Already have an account?
        <RouterLink to="/auth/signin" class="text-sm text-brand-500 font-medium underline">
          Login
        </RouterLink>
      </p>
      <p class="mt-2 text-brand-400 text-sm text-center">
        By signing up, I agree to the Leyyow
        <a
          href="https://leyyow.notion.site/Refund-policy-162f3934f3148085a337fc0d3cbffb99?pvs=4"
          target="_blank"
          rel="noopener noreferrer"
          class="underline"
        >
          Privacy Policy
        </a>
        and
        <a
          href="https://leyyow.notion.site/Refund-policy-162f3934f3148085a337fc0d3cbffb99?pvs=4"
          target="_blank"
          rel="noopener noreferrer"
          class="underline"
        >
          Terms of Services
        </a>
      </p>
    </div>
  </div>
</template>
