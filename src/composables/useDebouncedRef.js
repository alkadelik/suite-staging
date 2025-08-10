import { ref, watch, onBeforeUnmount } from "vue";

export function useDebouncedRef(sourceRef, delay = 750, onDebounce = () => {}) {
  const debounced = ref(sourceRef.value);
  const timeout = ref(null);

  const clear = () => {
    if (timeout.value) {
      clearTimeout(timeout.value);
      timeout.value = null;
    }
  };

  watch(sourceRef, (newVal) => {
    clear();
    timeout.value = setTimeout(() => {
      debounced.value = newVal;
      onDebounce();
    }, delay);
  });

  onBeforeUnmount(clear);

  return debounced;
}
