<script setup>
import { Icon } from "@iconify/vue";
import { computed, watch } from "vue";
import AppButton from "~/components/common/app-button.vue";
import Chip from "~/components/common/chip.vue";
import LoadingIcon from "~/components/common/loading-icon.vue";
import Modal from "~/components/common/modal.vue";
import { useGetOrderIssues } from "~/composables/api/sales/orders";

const props = defineProps({ modelValue: Boolean, order: Object });
const emit = defineEmits(["update:modelValue", "add", "view"]);

const orderId = computed(() => props.order?.id ?? null);

const { data: issues, isFetching, refetch } = useGetOrderIssues(orderId);

// Watch for modal open and refetch if order is available
watch(
  () => props.modelValue,
  (isOpen) => {
    if (isOpen && orderId.value) refetch();
  },
);

const getStatus = (issue) => {
  return issue.comments?.[issue.comments.length - 1]?.status;
};
</script>

<template>
  <Modal
    :open="modelValue"
    title="Complaints"
    size="md"
    @update:open="emit('update:modelValue', $event)"
  >
    <div class="flex justify-between mb-3 items-center">
      <h4 class="font-medium">All Complaints ({{ issues?.count || 0 }})</h4>
      <AppButton small label="Add Complaint" @click="emit('add')" />
    </div>

    <LoadingIcon v-if="isFetching" icon-class="!h-10 !w-10" class="!py-3" />

    <div v-else class="space-y-3">
      <template v-if="issues?.results?.length">
        <div
          v-for="issue in issues?.results"
          :key="issue.id"
          class="bg-brand-50 border border-brand-200 p-3 rounded-xl cursor-pointer"
          @click="emit('view', issue)"
        >
          <h4 class="font-medium text-sm truncate mb-2">{{ issue.title }}</h4>
          <div class="space-y-2">
            <div class="flex justify-between gap-1 text-sm">
              <div class="inline-flex gap-2 items-center text-brand-400">
                <Icon icon="solar:calendar-bold-duotone" class="h-5 w-5 text-brand-300" />
                <p>Created At</p>
              </div>
              <span class="text-right">{{ new Date(issue?.created_at).toDateString() }}</span>
            </div>
            <div class="flex justify-between gap-1 text-sm">
              <div class="inline-flex gap-2 items-center text-brand-400">
                <Icon icon="solar:calendar-bold-duotone" class="h-5 w-5 text-brand-300" />
                <p>Updated At</p>
              </div>
              <span class="text-right">{{ new Date(issue?.updated_at).toDateString() }}</span>
            </div>
          </div>
          <hr class="border-brand-200 my-2" />
          <div class="flex justify-between gap-3">
            <span class="px-2 py-0.5 border flex items-center justify-center rounded-full">
              <Icon
                :icon="
                  getStatus(issue) === 'merchant_action_required'
                    ? 'solar:shop-bold-duotone'
                    : getStatus(issue) === 'customer_action_required'
                      ? 'mdi:account'
                      : 'bxs:like'
                "
                class="text-brand-500 h-4 w-4"
              />
            </span>

            <Chip
              :label="issue.severity"
              dense
              class="capitalize"
              :variant="
                issue?.severity === 'high'
                  ? 'error'
                  : issue.severity === 'medium'
                    ? 'warning'
                    : 'default'
              "
            />
            <div class="flex-1" />
          </div>
        </div>
      </template>
      <p v-else class="text-center text-gray-500 py-6">No issues found.</p>
    </div>
  </Modal>
</template>
