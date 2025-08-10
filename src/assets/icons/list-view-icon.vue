<template>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 256 256"
    :class="[customClass, isActive ? activeColor : color]"
  >
    <!-- Top Bar -->
    <path
      fill="currentColor"
      d="M216 56v60a4 4 0 0 1-4 4H44a4 4 0 0 1-4-4V56a16 16 0 0 1 16-16h144a16 16 0 0 1 16 16"
    />

    <!-- Bottom Bar (with reduced opacity) -->
    <path
      fill="currentColor"
      class="opacity-60"
      d="M212 136H44a4 4 0 0 0-4 4v60a16 16 0 0 0 16 16h144a16 16 0 0 0 16-16v-60a4 4 0 0 0-4-4"
    />
  </svg>
</template>

<script setup>
defineProps({
  activeColor: {
    type: String, // tailwind class like "text-brand-500"
    required: true,
  },
  color: {
    type: String, // tailwind class like "text-brand-300"
    required: true,
  },
  isActive: {
    type: Boolean,
    default: false,
  },
  customClass: {
    type: String,
    default: "",
  },
});
</script>
