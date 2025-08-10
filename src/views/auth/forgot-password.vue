<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import { toast } from "vue3-toastify";
import AppButton from "~/components/common/app-button.vue";
import TextInput from "~/components/common/text-input.vue";
import { useForgotPasswordApi } from "~/composables/api/auth";

const form = ref({ email: "" });
const router = useRouter();

const { mutate: forgotPassword, isPending } = useForgotPasswordApi();
const onSubmit = () => {
  forgotPassword(form.value, {
    onSuccess: () => {
      toast.success("Password reset OTP sent to your email address.");
      router.push(`/auth/reset-password?email=${encodeURIComponent(form.value.email)}`);
    },
  });
};
</script>

<template>
  <div>
    <h3 class="text-lg font-medium text-brand-600 mb-1">Forgot Password</h3>
    <p class="text-sm text-brand-400 mb-4">
      Enter the email address you use to sign in, and we will send you an OTP to reset your
      password.
    </p>

    <form class="flex flex-col gap-3" @submit.prevent="onSubmit">
      <TextInput v-model="form.email" type="email" placeholder="abc@gmail.com" required />

      <AppButton type="submit" label="Send Reset OTP" :loading="isPending" class="w-full" />
    </form>

    <div class="mt-5 pb-4">
      <p class="text-sm font-normal text-center text-gray-500">
        Remember password?
        <RouterLink to="/auth/signin" class="text-sm text-brand-500 font-medium underline">
          Login
        </RouterLink>
      </p>
    </div>
  </div>
</template>
