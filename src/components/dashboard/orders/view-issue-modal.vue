<script setup>
import { Icon } from "@iconify/vue";
import { computed, ref, watch } from "vue";
import AppButton from "~/components/common/app-button.vue";
import Chip from "~/components/common/chip.vue";
import Modal from "~/components/common/modal.vue";
import TextInput from "~/components/common/text-input.vue";
import { useGetSingleIssue, useUpdateOrderIssue } from "~/composables/api/sales/orders";
import LoadingIcon from "~/components/common/loading-icon.vue";
import SelectInput from "~/components/common/select-input.vue";
import { toast } from "vue3-toastify";

const props = defineProps({ modelValue: Boolean, loading: Boolean, issue: Object });
const emit = defineEmits(["close", "back", "refresh"]);

const issueId = computed(() => props.issue?.id ?? null);

const { data: singleIssue, isFetching, refetch } = useGetSingleIssue(issueId);

// Watch for modal open and refetch if order is available
watch(
  () => props.modelValue,
  (isOpen) => {
    if (isOpen && issueId.value) refetch();
  },
);

const form = ref({ text: "", status: { label: "", value: "" } });
const showStatus = ref(false);

const { mutate: updateIssue, isPending: isUpdating } = useUpdateOrderIssue();
const onSubmit = () => {
  updateIssue(
    { issueId: issueId.value, payload: { ...form.value, status: form.value.status.value } },
    {
      onSuccess: () => {
        toast.success("Complaint updated");
        form.value = { text: "", status: { label: "", value: "" } };
        showStatus.value = false;
        refetch();
        emit("refresh");
      },
    },
  );
};
</script>

<template>
  <Modal
    :open="modelValue"
    :title="issue?.title"
    size="md"
    :back="
      () => {
        emit('back');
      }
    "
    @update:open="emit('close')"
  >
    <LoadingIcon v-if="isFetching" icon-class="!h-10 !w-10" class="!py-3" />

    <div v-else class="space-y-4 pb-32">
      <div v-for="(item, i) in singleIssue?.comments" :key="i" class="flex flex-col items-end">
        <p class="self-center text-center text-xs text-brand-300 mb-1">
          {{
            new Date(item?.created_at).toDateString() +
            " || " +
            new Date(item?.created_at).toLocaleTimeString()
          }}
        </p>
        <div class="max-w-[80%] p-2 rounded-lg rounded-br-none text-white bg-brand-500 mb-1">
          <p class="text-sm mb-1">
            {{ item?.text }}
          </p>
          <span
            class="px-2 py-1 border inline-flex items-center justify-center bg-white rounded-full"
          >
            <Icon
              :icon="
                item?.status === 'merchant_action_required'
                  ? 'solar:shop-bold-duotone'
                  : item?.status === 'customer_action_required'
                    ? 'mdi:account'
                    : 'bxs:like'
              "
              class="text-brand-500"
            />
          </span>
        </div>
        <div class="flex justify-end">
          <Chip dense :label="typeof item?.admin !== 'number' ? 'Admin' : 'Admin'" />
        </div>
      </div>
    </div>

    <form
      class="bg-white fixed bottom-0 w-full -mx-4 p-2 flex justify-between items-end gap-2"
      @submit.prevent="onSubmit"
    >
      <div class="flex flex-col gap-1 w-full">
        <SelectInput
          v-model="form.status"
          :options="[
            { label: 'Merchant action required', value: 'merchant_action_required' },
            { label: 'Customer action required', value: 'customer_action_required' },
          ]"
          :menu-direction="'up'"
          :class="'w-full'"
          required
        />
        <TextInput v-model="form.text" class="w-full" placeholder="Enter text" required />
      </div>
      <AppButton type="submit" :loading="isUpdating">
        <Icon icon="mingcute:send-fill" class="h-8 w-8" />
      </AppButton>
    </form>

    <!--  -->
    <Modal :open="showStatus" size="md" centered @update:open="showStatus = false">
      <form class="space-y-6 pt-4 pb-6" @submit.prevent="onSubmit">
        <SelectInput
          v-model="form.status"
          label="Select Status"
          :options="[
            { label: 'Merchant action required', value: 'merchant_action_required' },
            { label: 'Customer action required', value: 'customer_action_required' },
          ]"
          required
        />

        <AppButton type="submit" class="w-full" label="Submit" :loading="isUpdating" />
      </form>
    </Modal>
  </Modal>
</template>
