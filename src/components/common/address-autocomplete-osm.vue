<template>
  <div class="relative w-full font-sans">
    <input
      v-model="query"
      type="text"
      :placeholder="placeholder"
      class="font-sans w-full py-3 px-2 border-brand-200 border rounded-md text-xs placeholder:text-black/60 placeholder:text-xs focus:border-black/60 focus:outline-none"
      @input="onInput"
      @blur="hideSuggestions"
      @focus="onInput"
    />
    <ul
      v-if="suggestions.length && showDropdown"
      class="absolute z-10 bg-white border border-gray-300 mt-1 w-full max-h-60 overflow-y-auto rounded-md shadow-md text-xs"
    >
      <li
        v-for="suggestion in suggestions"
        :key="suggestion.place_id || suggestion.osm_id"
        class="px-3 py-2 cursor-pointer hover:bg-gray-100"
        @mousedown.prevent="selectSuggestion(suggestion)"
      >
        {{ suggestion.display_name }}
      </li>
    </ul>
  </div>
</template>

<script setup>
import { ref } from "vue";

defineProps({
  modelValue: { type: [String, Object], default: "" },
  placeholder: { type: String, default: "Enter an address" },
});
const emit = defineEmits(["update:modelValue"]);

const query = ref("");
const suggestions = ref([]);
const showDropdown = ref(false);
let debounceTimer;

function onInput() {
  emit("update:modelValue", query.value);
  clearTimeout(debounceTimer);
  if (!query.value.trim()) {
    suggestions.value = [];
    return;
  }
  debounceTimer = setTimeout(fetchSuggestions, 300);
}

async function fetchSuggestions() {
  const base = "https://nominatim.openstreetmap.org/search";
  const url = `${base}?q=${encodeURIComponent(query.value)}&countrycodes=ng&format=json&addressdetails=1&limit=5`;

  try {
    const res = await fetch(url, {
      headers: {
        "Accept-Language": "en",
        "User-Agent": "YourAppName/1.0 (your@email.com)", // required by Nominatim's usage policy
      },
    });
    const data = await res.json();
    suggestions.value = Array.isArray(data) ? data : [];
    showDropdown.value = true;
  } catch (err) {
    console.error("Nominatim fetch failed:", err);
    suggestions.value = [];
  }
}

function selectSuggestion(suggestion) {
  query.value = suggestion.display_name;
  showDropdown.value = false;
  suggestions.value = [];
  emit("update:modelValue", suggestion); // Emit the full place object
}

function hideSuggestions() {
  setTimeout(() => {
    showDropdown.value = false;
  }, 150);
}
</script>
