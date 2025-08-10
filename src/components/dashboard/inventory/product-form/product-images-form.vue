<script setup>
import { Icon } from "@iconify/vue";
import { ref, watch } from "vue";
import { toast } from "vue3-toastify";
import AppIcon from "~/components/common/app-icon.vue";

const props = defineProps({ previews: { type: Array, default: () => [] } });
const emit = defineEmits(["update:images"]);

const MAX_IMAGES = 5;
const MAX_FILE_SIZE = 1.5 * 1024 * 1024; // 1.5MB

const form = ref({ images: Array(5).fill(null) }); // Array to store image files
const imagePreviews = ref(Array(5).fill(null)); // Stores image preview URLs

// Initialize with existing images if provided
watch(
  () => props.previews,
  (newPreviews) => {
    // Reset arrays
    form.value.images = Array(MAX_IMAGES).fill(null);
    imagePreviews.value = Array(MAX_IMAGES).fill(null);

    if (newPreviews.length) {
      const previews = newPreviews.slice(0, MAX_IMAGES);
      previews.forEach((url, index) => {
        if (url) {
          imagePreviews.value[index] = url;
          // Mark slots with existing images as occupied with a special marker
          form.value.images[index] = "existing_image";
        }
      });
    }
  },
  { immediate: true },
);

const fileInput = ref(null);

const setMaxSelectable = (e) => {
  const maxSelectable = form.value.images.filter((img) => img === null).length;

  if (maxSelectable === 0) {
    toast.info("You can only upload 5 images.");
    e.preventDefault();
  }
};

const onFileChange = (event) => {
  const maxAllowed = form.value.images.filter((img) => img === null).length;

  let files = Array.from(event.target.files);

  if (files.length > maxAllowed) {
    toast.info(`You could only add ${maxAllowed} more image${maxAllowed > 1 ? "s" : ""}.`);
    files = files.slice(0, maxAllowed); // Restrict to available slots
  }

  files.forEach((file) => {
    if (file.size > MAX_FILE_SIZE) {
      toast.info(`"${file.name}" is larger than 1.5MB and was not added.`);
      return;
    }

    // Find first null slot (skip existing images)
    const insertIndex = form.value.images.findIndex((img) => img === null);
    if (insertIndex !== -1) {
      form.value.images[insertIndex] = file;
      imagePreviews.value[insertIndex] = URL.createObjectURL(file);
    }
  });

  emitImageChanges();

  // Reset file input so users can re-select the same file if needed
  event.target.value = null;
};

const removeImage = (index) => {
  // Clean up memory for new image files being removed (not existing images)
  if (imagePreviews.value[index] && form.value.images[index] instanceof File) {
    URL.revokeObjectURL(imagePreviews.value[index]);
  }

  // Shift all subsequent images/previews one step left
  for (let i = index; i < MAX_IMAGES - 1; i++) {
    form.value.images[i] = form.value.images[i + 1];
    imagePreviews.value[i] = imagePreviews.value[i + 1];
  }

  // Clear the last slot (since it was moved up)
  form.value.images[MAX_IMAGES - 1] = null;
  imagePreviews.value[MAX_IMAGES - 1] = null;

  emitImageChanges();
};

const emitImageChanges = () => {
  emit("update:images", {
    images: form.value.images.map((img) => (img instanceof File ? img : null)), // Only emit actual File objects
    previews: imagePreviews.value,
  });
};
</script>

<template>
  <div>
    <!-- Multi Image Upload -->
    <div class="flex flex-wrap gap-2 justify-center">
      <label for="multi-image-upload">
        <div
          class="cursor-pointer w-52 rounded-lg bg-brand-50 border border-dashed border-brand-500 flex flex-col items-center justify-center text-brand-300 py-4 px-2"
        >
          <Icon icon="lets-icons:add-square-duotone" class="text-brand-500 h-12 w-12" />
          <p class="text-xs text-center text-brand-600 mt-1">Upload up to 5 images</p>
          <p class="text-xs text-center text-brand-400">Not more than 1.5MB each</p>
          <p class="text-xs text-center">Accepts .jpeg, .png, .svg, .webp, .heic, .heif, .avif</p>
        </div>
        <input
          id="multi-image-upload"
          ref="fileInput"
          type="file"
          accept="image/jpeg,image/png,image/svg+xml,image/webp,image/heic,image/heif,image/avif"
          multiple
          class="hidden"
          @click="setMaxSelectable"
          @change="onFileChange"
        />
      </label>
    </div>

    <!-- Preview Thumbnails -->
    <div class="flex justify-center gap-2 mt-4">
      <template v-for="(src, index) in imagePreviews" :key="index">
        <div
          v-if="src"
          class="relative w-16 h-16 bg-brand-50 border rounded-lg flex items-center justify-center overflow-hidden"
        >
          <img :src="src" class="rounded-lg object-cover w-full h-full" />
          <button
            type="button"
            class="absolute top-0 right-0 text-error p-0.5 bg-brand-200 rounded-bl-lg rounded-tr-lg"
            @click.prevent="removeImage(index)"
          >
            <AppIcon name="Trash" class="text-error" :size="16" />
          </button>
        </div>
      </template>
    </div>
  </div>
</template>
