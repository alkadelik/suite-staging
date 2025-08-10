<script setup>
import { computed, ref, watch } from "vue";
import { toast } from "vue3-toastify";
import AppButton from "~/components/common/app-button.vue";
import Modal from "~/components/common/modal.vue";
import SelectInput from "~/components/common/select-input.vue";
import TextInput from "~/components/common/text-input.vue";
import {
  useCreateBankAccount,
  useGetSupportedBanks,
  useResolveBankAccount,
} from "~/composables/api/business";

defineProps({ modelValue: Boolean });
const emit = defineEmits(["update:modelValue", "refresh"]);

const form = ref({
  account_number: "",
  // bvn: "",
  bank_code: { label: "", value: "" },
  account_name: "",
});

const errormsg = ref("");

const { data: banks = [] } = useGetSupportedBanks();
const supportedBanks = computed(
  () => banks.value?.map((x) => ({ label: x.name, value: x.code })) || [],
);

const { mutate: resolveAccount, isPending: isResolving } = useResolveBankAccount();

watch(
  () => form.value.account_number,
  (newV) => {
    if (form.value.bank_code.value && newV?.length === 10) {
      resolveAccount(
        { account_number: newV, bank_code: form.value.bank_code.value },
        {
          onSuccess: (res) => {
            if (res.data.account_name) {
              form.value.account_name = res.data.account_name;
              errormsg.value = "";
            } else {
              errormsg.value = "No account name found.";
              form.value.account_name = "";
            }
          },
          onError: (err) => {
            console.log("error", err);
            errormsg.value = "Invalid account details. Please check.";
            form.value.account_name = "";
          },
        },
      );
    } else {
      errormsg.value = "Account number must be 10 digits.";
      form.value.account_name = "";
    }
  },
);

watch(
  () => form.value.bank_code,
  () => {
    form.value.account_name = "";
    form.value.account_number = "";
    errormsg.value = "";
  },
  { deep: true },
);

const { mutate: createBankAccount, isPending } = useCreateBankAccount();

const onSubmit = () => {
  const payload = {
    ...form.value,
    bank_code: form.value.bank_code.value,
    bank_name: form.value.bank_code.label,
  };
  createBankAccount(payload, {
    onSuccess: () => {
      toast.success("Bank account details saved!");
      emit("update:modelValue", false);
      emit("refresh");
    },
  });
};
</script>

<template>
  <Modal
    :open="modelValue"
    title="Add Settlement Account"
    size="md"
    @update:open="emit('update:modelValue', $event)"
  >
    <form class="flex flex-col gap-4" @submit.prevent="onSubmit">
      <SelectInput
        v-model="form.bank_code"
        label="Select Bank"
        :options="supportedBanks"
        required
        searchable
      />

      <div>
        <TextInput
          v-model="form.account_number"
          label="Account Number"
          required
          placeholder="e.g. 0123456789"
          :append-icon="form.account_name && 'solar:check-circle-bold-duotone'"
        />
        <p
          v-if="errormsg || form.account_name || isResolving"
          :class="[
            'text-xs mt-1.5 font-medium text-brand-300',
            isResolving ? 'text-brand-300' : errormsg ? 'text-error' : 'text-brand-500',
          ]"
        >
          {{ isResolving ? "Validating..." : errormsg || form.account_name }}
        </p>
      </div>

      <!-- <TextInput v-model="form.bvn" label="BVN" required placeholder="e.g. 12345678901" /> -->

      <AppButton type="submit" label="Save" :loading="isPending" class="w-full" />
    </form>
  </Modal>
</template>
