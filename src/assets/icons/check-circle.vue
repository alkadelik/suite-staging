<template>
  <svg
    :class="customClass"
    width="12"
    height="12"
    viewBox="0 0 12 12"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    v-bind="$attrs"
  >
    <path
      opacity="0.4"
      d="M6 11C8.76142 11 11 8.76142 11 6C11 3.23858 8.76142 1 6 1C3.23858 1 1 3.23858 1 6C1 8.76142 3.23858 11 6 11Z"
      fill="#008060"
    />
    <path
      d="M5.28875 7.7898C5.18875 7.7898 5.09375 7.7498 5.02375 7.6798L3.60875 6.2648C3.46375 6.1198 3.46375 5.8798 3.60875 5.7348C3.75375 5.5898 3.99375 5.5898 4.13875 5.7348L5.28875 6.8848L7.85875 4.3148C8.00375 4.1698 8.24375 4.1698 8.38875 4.3148C8.53375 4.4598 8.53375 4.6998 8.38875 4.8448L5.55375 7.6798C5.48375 7.7498 5.38875 7.7898 5.28875 7.7898Z"
      fill="#008060"
    />
  </svg>
</template>

<script setup>
import { computed } from "vue";

const props = defineProps({
  class: {
    type: [String, Array, Object],
    default: "",
  },
});

const customClass = computed(() => props.class);
</script>
