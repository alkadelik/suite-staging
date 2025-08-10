<template>
  <div>
    <div class="flex justify-end px-4 py-2">
      <AppButton
        icon="mdi:logout"
        variant="outlined"
        small
        class="!text-error !bg-error/10"
        icon-class="text-error"
        @click="signoutModal = true"
      />
    </div>
    <!-- <AppButton
      variant="text"
      :icon="'solar:square-arrow-left-bold-duotone'"
      small
      icon-class="!h-7 !w-7 !text-brand-400"
      class="my-3"
      @click="router.back()"
    /> -->
    <div>
      <div class="mb-5 sm:mb-8">
        <h1 class="mb-2 font-bold text-gray-800 text-2xl">Confirm email address</h1>
        <p class="text-sm text-gray-500">
          We've sent a six digit code to {{ authStore.userEmail }}. Please enter the code below to
          confirm your email address.
        </p>
        <button
          type="button"
          to="/auth/signup"
          class="text-sm text-brand-500 font-medium underline py-2"
          @click="openEmailChangeModal = true"
        >
          Change Email
        </button>
      </div>

      <form class="flex flex-col gap-5" @submit.prevent="handleSubmit">
        <OtpInput v-model="body.otp" label="Enter Code" />

        <AppButton
          type="submit"
          label="Submit"
          :disabled="body.otp.length < 6"
          class="w-full"
          :loading="isConfirmingEmail || isConfirmingNewEmail"
        />
      </form>

      <div class="mt-5">
        <p class="text-sm font-normal text-center text-gray-500 sm:text-start">
          Didn't Get The Code?
          <template v-if="canResend">
            <button
              type="button"
              class="text-sm text-brand-500 font-medium hover:underline"
              :disabled="isResendingEmail"
              @click="handleResendCode"
            >
              {{ isResendingEmail ? "Resending..." : "Resend Code" }}
            </button>
          </template>
          <CountdownTimer
            v-else
            :duration="60"
            :start="countdownActive"
            @finished="onCountdownFinished"
          />
        </p>
      </div>
    </div>

    <!-- modals -->
    <ChangeEmailModal v-model="openEmailChangeModal" @email-changed="emailChanged = true" />
    <LogoutModal v-model="signoutModal" />
  </div>
</template>
<script setup>
import AppButton from "~/components/common/app-button.vue";
import { useRouter } from "vue-router";
import { reactive, ref } from "vue";
import { useAuthStore } from "~/stores/auth";
import ChangeEmailModal from "~/components/auth/confirm-email/change-email-modal.vue";
import {
  useConfirmEmail,
  useConfirmNewEmail,
  useResendVerificationCode,
} from "~/composables/api/auth";
import { toast } from "vue3-toastify";
import LogoutModal from "~/components/others/logout-modal.vue";
import CountdownTimer from "~/components/common/countdown-timer.vue";
import OtpInput from "~/components/common/otp-input.vue";

const { mutate: confirmEmail, isPending: isConfirmingEmail } = useConfirmEmail();
const { mutate: confirmNewEmail, isPending: isConfirmingNewEmail } = useConfirmNewEmail();
const { mutate: resendCode, isPending: isResendingEmail } = useResendVerificationCode();

const router = useRouter();
const body = reactive({
  otp: "",
});
const authStore = useAuthStore();
const emailChanged = ref(false);
const openEmailChangeModal = ref(false);
const signoutModal = ref(false);

const canResend = ref(true);
const countdownActive = ref(false);
const resendBody = reactive({
  email: authStore.userEmail,
});

const handleResendCode = () => {
  resendCode(resendBody, {
    onSuccess: () => {
      toast.success("Verification code resent!");
      canResend.value = false;
      countdownActive.value = true;
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || error?.message || "Failed to resend code");
    },
  });
};

const onCountdownFinished = () => {
  canResend.value = true;
  countdownActive.value = false;
};

const handleSubmit = () => {
  const onSuccess = () => {
    toast.success("Email verified successfully");
    authStore.setEmailConfirmed();
    router.push("/dashboard/sales/orders");
  };

  const onError = (error) => {
    const message =
      error?.response?.data?.message || error?.message || "An unexpected error occurred";
    toast.error(message);
  };

  if (emailChanged.value) {
    confirmNewEmail(body, { onSuccess, onError });
  } else {
    confirmEmail(body, { onSuccess, onError });
  }
};
</script>
