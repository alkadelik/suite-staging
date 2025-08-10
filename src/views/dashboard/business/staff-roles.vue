<script setup>
import { Icon } from "@iconify/vue";
import { computed, ref } from "vue";
import { toast } from "vue3-toastify";
import AppButton from "~/components/common/app-button.vue";
import Chip from "~/components/common/chip.vue";
import Dropdown from "~/components/common/dropdown.vue";
import LoadingIcon from "~/components/common/loading-icon.vue";
import SearchBar from "~/components/common/search-bar.vue";
import Tabs from "~/components/common/tabs.vue";
import EmptyData from "~/components/dashboard/empty-data.vue";
import InviteUserModal from "~/components/dashboard/settings/invite-user-modal.vue";
import { useGetAllRoles, useGetAllStaff } from "~/composables/api/staff-roles";
import { useAuthStore } from "~/stores/auth";

const tab = ref("staff");

const tabLists = [
  { label: "Staff & Users", value: "staff" },
  { label: "Manage Roles", value: "roles" },
];

const action = () => toast("Coming soon");
const menuItems = computed(() => [
  { label: "Cancel invitation", icon: "uim:box", action },
  { label: "Reactivate", icon: "uim:box", action },
  { label: "Suspend", icon: "uim:box", action },
  { label: "Remove", icon: "solar:trash-bin-trash-bold-duotone", class: "text-error", action },
]);

const showInvite = ref(false);

const { user } = useAuthStore();
const { data: allStaff, isPending, refetch: refetchStaff } = useGetAllStaff(user.store?.id);
const { data: allRoles } = useGetAllRoles(user.store?.id);
</script>

<template>
  <div>
    <Tabs v-model="tab" :tabs="tabLists" class="mb-4" equal>
      <template #staff>
        <h3 class="text-base font-semibold mb-2">All Staff ({{ allStaff?.length || 0 }})</h3>
        <div class="flex gap-3 items-center">
          <SearchBar placeholder="Search by name..." />
          <AppButton label="Invite" small @click="showInvite = true" />
        </div>

        <LoadingIcon v-if="isPending" />

        <section v-else class="mt-6 divide-y divive-brand-200">
          <EmptyData />
          <div
            v-for="(staff, n) in allStaff"
            :key="n"
            class="grid grid-cols-5 items-center gap-4 py-3 px-2"
          >
            <div class="col-span-3">
              <div class="flex items-center gap-1">
                <h4 class="text-sm truncate font-medium">Theophilus Ojochegbe</h4>
                <Chip label="Manager" dense />
              </div>
              <p class="text-xs text-brand-300">symplytheo@gmail.com</p>
            </div>
            <div class="text-sm text-center">Active</div>
            <div class="text-right">
              <Dropdown :items="menuItems">
                <template #label>
                  <Icon icon="tabler:dots" class="text-lg" />
                </template>
              </Dropdown>
            </div>
          </div>
        </section>
      </template>

      <template #roles>
        <ul>
          <li v-for="(role, y) in allRoles" :key="y" class="px-3 py-2 text-sm">
            {{ role.name }}
          </li>
        </ul>
      </template>
    </Tabs>

    <!--  -->
    <InviteUserModal v-model="showInvite" :roles="allRoles" @refetch="refetchStaff" />
  </div>
</template>
