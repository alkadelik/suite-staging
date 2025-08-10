<script setup>
import { useRoute, useRouter } from "vue-router";
import { toast } from "vue3-toastify";
import { Form, Field } from "vee-validate";
import * as yup from "yup";

import AppButton from "~/components/common/app-button.vue";
import TextInput from "~/components/common/text-input.vue";
import { useResetPasswordApi } from "~/composables/api/auth";
import { passwordSchema } from "~/utilities/validationSchemas";
import PasswordStrength from "~/components/others/password-strength.vue";
import StepperWizard from "~/components/common/stepper-wizard.vue";
import OtpInput from "~/components/common/otp-input.vue";
import { ref } from "vue";

const router = useRouter();
const route = useRoute();
const email = route.query.email ? decodeURIComponent(route.query.email) : null;

const { mutate: resetPassword, isPending } = useResetPasswordApi();

const schema = yup.object({
  new_password: passwordSchema,
  confirm_password: yup
    .string()
    .oneOf([yup.ref("new_password")], "Passwords do not match")
    .required("Please confirm your password"),
});

const activeStep = ref(0);
const otp = ref("");
const newPassword = ref("");

const onSubmit = (values) => {
  resetPassword(
    { new_password: values.new_password, email, otp: otp.value },
    {
      onSuccess: () => {
        router.replace("/auth/signin");
        setTimeout(() => {
          toast.success("Password reset successfully. Login to continue.");
        }, 100);
      },
    },
  );
};
</script>

<template>
  <div class="w-full max-w-md pt-10 mx-auto">
    <RouterLink
      to="/auth/signin"
      class="inline-flex items-center font-medium text-sm text-brand-500 hover:underline"
    >
      <svg
        class="stroke-current"
        xmlns="http://www.w3.org/2000/svg"
        width="20"
        height="20"
        viewBox="0 0 20 20"
        fill="none"
      >
        <path
          d="M12.7083 5L7.5 10.2083L12.7083 15.4167"
          stroke=""
          stroke-width="1.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
      Back to Login
    </RouterLink>
  </div>
  <div class="flex flex-col justify-center flex-1 w-full max-w-md mx-auto">
    <div>
      <div class="mb-4 sm:mb-8">
        <h1 class="font-bold text-gray-800 text-2xl">Reset Password</h1>
      </div>

      <StepperWizard v-model="activeStep" :steps="[1, 2]" :show-indicators="false">
        <template #default="{ step, onPrev, onNext }">
          <div v-if="step === 0" class="space-y-6">
            <p class="text-sm text-brand-400 mb-2">
              Enter the 6-digit password reset OTP sent to your email -
              <i class="text-brand-500">{{ email }}</i>
            </p>

            <OtpInput v-model="otp" />

            <AppButton
              label="Continue"
              :disabled="otp.length !== 6"
              class="w-full"
              @click="onNext"
            />

            <p class="text-sm text-brand-400 text-center">
              Wrong email or didn't receive the OTP?
              <RouterLink to="/auth/forgot-password" class="text-brand-500 font-medium underline"
                >Resend OTP</RouterLink
              >
            </p>
          </div>

          <div v-if="step === 1">
            <Form
              v-slot="{ errors: formErrors }"
              class="flex flex-col gap-5"
              :validation-schema="schema"
              @submit="onSubmit"
            >
              <p class="text-sm text-gray-500">
                Enter and confirm your new password to complete reset process.
              </p>

              <Field
                v-slot="{ field, errors: fieldErrors }"
                name="new_password"
                validate-on-model-update
              >
                <TextInput
                  v-bind="field"
                  type="password"
                  label="New Password"
                  placeholder="Enter password"
                  name="new_password"
                  required
                  :error="fieldErrors[0]"
                  @update:model-value="newPassword = $event"
                />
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

              <div>
                <p class="text-brand-400 text-sm">Password Strength</p>
                <PasswordStrength :model-value="newPassword" />
              </div>

              <div class="flex gap-2">
                <AppButton variant="outlined" label="Back" class="w-1/3" @click="onPrev" />
                <AppButton
                  type="submit"
                  label="Reset Password"
                  :loading="isPending"
                  :disabled="isPending || Object.keys(formErrors).length > 0"
                  class="w-2/3"
                />
              </div>
            </Form>
          </div>
        </template>
      </StepperWizard>
    </div>
  </div>
</template>
