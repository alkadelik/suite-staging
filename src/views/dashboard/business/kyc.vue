<script setup>
import { ref, computed, reactive } from "vue";
import { useRouter } from "vue-router";
import { toast } from "vue3-toastify";
import AppButton from "~/components/common/app-button.vue";
import TextInput from "~/components/common/text-input.vue";
import AppIcon from "~/components/common/app-icon.vue";
import { Icon } from "@iconify/vue";
import KycModal from "~/components/setup-website/kyc-modal.vue";
import { useUpdateKycInfo } from "~/composables/api/auth";

const router = useRouter();

const { mutate: updateKycInfo, isPending: isUpdatingKycInfo } = useUpdateKycInfo();
const openKycModal = ref(false);
const selectedDocument = ref("");
const activeId = ref(1);
const kycForm = reactive({
  photo_id: null,
  nin: "",
  bvn: "",
});

const bvnError = computed(() => {
  const bvn = kycForm.bvn;
  if (!bvn) return "BVN is required";
  if (bvn.length !== 11) return "BVN must be exactly 11 digits";
  return "";
});

const selectDocument = (document) => {
  selectedDocument.value = document.title;
  activeId.value = document.id;
  openKycModal.value = true;
};

const cards = ref([
  {
    id: 1,
    icon: "solar:shop-bold-duotone",
    submitted: false,
    title: "Driver's License",
  },
  {
    id: 2,
    icon: "solar:shop-bold-duotone",
    submitted: false,
    title: "Permanent voter's card (PVC)",
  },
  {
    id: 3,
    icon: "solar:shop-bold-duotone",
    submitted: false,
    title: "International Passport",
  },
]);

const handleKycSubmitted = (id) => {
  cards.value.forEach((card) => {
    card.submitted = card.id === id;
  });
  openKycModal.value = false;
};

const handleSubmitKyc = () => {
  const formData = new FormData();
  Object.entries(kycForm).forEach(([key, value]) => {
    if (value) formData.append(key, value);
  });

  updateKycInfo(formData, {
    onSuccess: () => {
      toast.success("KYC info submitted successfully!");
      router.push("/dashboard/business");
    },
    onError: () => {
      toast.error("Failed to submit KYC info. Please try again.");
    },
  });
};
</script>

<template>
  <div>
    <h3 class="text-2xl font-semibold text-brand-600 mb-1">Complete your KYC</h3>
    <p class="text-brand-400 text-sm mb-4">
      Provide us with a means of identification e.g Driver’s license, PVC, international Passport
    </p>

    <p class="mb-2 text-brand-300 text-sm">Select one of these</p>

    <div
      v-for="doc in cards"
      :key="doc.id"
      class="border border-brand-200 flex p-4 cursor-pointer justify-between rounded-md mb-2"
      @click="
        () => {
          selectDocument(doc);
        }
      "
    >
      <div class="flex gap-3 items-center">
        <div class="border rounded-md flex justify-center items-center p-1">
          <component
            :is="doc.icon?.includes(':') ? Icon : AppIcon"
            v-if="doc.icon"
            :icon="doc.icon"
            :name="doc.icon"
            :size="20"
            class="text-brand-300 h-5 w-5 group-hover:text-brand-500"
          />
        </div>
        <p class="text-brand-400 text-sm">{{ doc.title }}</p>
      </div>

      <div class="flex justify-center items-center">
        <AppIcon v-if="!doc.submitted" name="ArrowRight" class="text-brand-300" />
        <AppIcon v-if="doc.submitted" name="TickCircle" class="text-brand-500" />
      </div>
    </div>

    <TextInput
      v-model="kycForm.bvn"
      label="Add BVN"
      placeholder="e.g 478884878892768474"
      class="mt-4 pt-4 border-t-2 border-brand-200"
      maxlength="11"
      :error="bvnError"
      required
      @input="kycForm.bvn = kycForm.bvn.slice(0, 11)"
    />

    <div class="flex gap-3 absolute bottom-0 left-0 right-0 p-4">
      <AppButton
        label="Submit KYC Info"
        class="w-full"
        :loading="isUpdatingKycInfo"
        @click="handleSubmitKyc"
      />
    </div>

    <!-- Modals -->
    <KycModal
      v-model="openKycModal"
      v-model:form="kycForm"
      :active-id="activeId"
      :document="selectedDocument"
      @submitted="handleKycSubmitted"
    />
  </div>
</template>
