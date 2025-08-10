import { defineStore } from "pinia";
import { ref } from "vue";

export const useFeedbackStore = defineStore("feedback", () => {
  const INITIAL_SUCCESS_STATE = { open: false, title: "", subtitle: "", link: "", linkText: "" };
  const successModal = ref(INITIAL_SUCCESS_STATE);

  const openSuccessModal = (payload) => {
    successModal.value = { open: true, ...payload };
  };

  const closeSuccessModal = () => {
    successModal.value = INITIAL_SUCCESS_STATE;
  };

  return { successModal, openSuccessModal, closeSuccessModal };
});
