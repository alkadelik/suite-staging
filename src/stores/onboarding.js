import { defineStore } from "pinia";
import { ref } from "vue";

export const useOnboardingStore = defineStore("modal", () => {
  const takeATour = ref(false);
  const takeATourComplete = ref(false);
  const createFirstOrder = ref(false);

  function toggleTakeATour(val) {
    takeATour.value = val;
    if (val) {
      takeATourComplete.value = false;
      createFirstOrder.value = false;
    }
  }

  function toggleTakeATourComplete(val) {
    takeATourComplete.value = val;

    if (val) {
      takeATour.value = false;
      createFirstOrder.value = false;
    }
  }

  function toggleCreateFirstOrder(val) {
    createFirstOrder.value = val;

    if (val) {
      takeATour.value = false;
      takeATourComplete.value = false;
    }
  }

  // general modal and callout functionality
  const modalIsVisible = ref(false);
  const calloutIsVisible = ref(false);
  const showStoreNotLiveBanner = ref(false);
  const storeIsLive = ref(true);

  function openModal() {
    modalIsVisible.value = true;
  }

  function closeModal() {
    modalIsVisible.value = false;
  }

  function openCallout() {
    calloutIsVisible.value = true;
  }

  function closeCallout() {
    calloutIsVisible.value = false;
  }

  function toggleStoreNotLiveBanner(val) {
    showStoreNotLiveBanner.value = val;
  }

  function toggleStoreIsLive(val) {
    storeIsLive.value = val;
    if (val) {
      showStoreNotLiveBanner.value = false;
    }
  }

  return {
    takeATour,
    takeATourComplete,
    createFirstOrder,
    toggleCreateFirstOrder,
    toggleTakeATour,
    toggleTakeATourComplete,

    // general
    modalIsVisible,
    calloutIsVisible,
    showStoreNotLiveBanner,
    storeIsLive,
    toggleStoreNotLiveBanner,
    toggleStoreIsLive,
    openModal,
    closeModal,
    openCallout,
    closeCallout,
  };
});
