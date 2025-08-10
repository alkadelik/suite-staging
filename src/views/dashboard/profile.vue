<script setup>
import { Icon } from "@iconify/vue";
import { ref } from "vue";
import AppButton from "~/components/common/app-button.vue";
import LoadingIcon from "~/components/common/loading-icon.vue";
import ChangeEmailModal from "~/components/dashboard/profile/change-email-modal.vue";
import ChangePasswordModal from "~/components/dashboard/profile/change-password-modal.vue";
import EditNameModal from "~/components/dashboard/profile/edit-name-modal.vue";
import { useGetProfile } from "~/composables/api/auth";
import { useAuthStore } from "~/stores/auth";

const { user } = useAuthStore();

const showEdit = ref(false);
const showPass = ref(false);
const showEmail = ref(false);

const getInitials = (name) => {
  if (!name) return "";
  return name
    .split(" ")
    .filter((word) => word.length > 0)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");
};

const { data: profile, isPending, isFetching, refetch } = useGetProfile();
</script>

<template>
  <LoadingIcon v-if="isPending || isFetching" />
  <div v-else>
    <div class="flex justify-end mb-1">
      <AppButton variant="outlined" small @click="showEdit = true">
        <Icon icon="ph:pencil-line-duotone" class="h-5 w-5" />
        Edit
      </AppButton>
    </div>

    <div class="flex flex-col items-center justify-center gap-1 mb-6">
      <span
        :class="[
          'h-20 w-20 rounded-full bg-brand-50 border border-brand-200 flex items-center justify-center',
          'text-brand-500 text-3xl font-bold',
        ]"
      >
        {{
          getInitials(
            (profile?.first_name + " " + profile?.last_name).trim() || user?.store?.store_name,
          )
        }}
      </span>
      <h3 class="text-lg font-semibold text-center">
        {{ (profile?.first_name + " " + profile?.last_name).trim() || user?.store?.store_name }}
      </h3>
    </div>

    <div class="mt-4 text-sm space-y-6">
      <div>
        <div class="inline-flex gap-2 items-center text-brand-400 font-medium">
          <Icon icon="lets-icons:message-duotone" class="h-6 w-6 text-brand-300" />
          <p>Email</p>
        </div>
        <div class="flex justify-between gap-1 items-start">
          <p class="text-brand-600 font-medium">{{ profile?.email }}</p>
          <!-- Hidden cos endpoint not connected/not exist -->
          <!-- <AppButton variant="text" label="Change Email" smaller @click="showEmail = true" /> -->
        </div>
      </div>

      <div>
        <div class="inline-flex gap-2 items-center text-brand-400 font-medium">
          <Icon icon="solar:key-square-bold-duotone" class="h-6 w-6 text-brand-300" />
          <p>Password</p>
        </div>
        <div class="flex justify-between gap-1 items-start">
          <p class="text-brand-600 font-medium">************************</p>
          <AppButton variant="text" label="Change Password" smaller @click="showPass = true" />
        </div>
      </div>
    </div>

    <!--  -->
    <EditNameModal v-model="showEdit" :profile="profile" @refresh="refetch" />
    <ChangeEmailModal v-model="showEmail" />
    <ChangePasswordModal v-model="showPass" />
  </div>
</template>
