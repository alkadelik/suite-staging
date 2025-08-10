<script setup>
import { Icon } from "@iconify/vue";
import { ref, watch } from "vue";
import { toast } from "vue3-toastify";
import AppButton from "~/components/common/app-button.vue";
import Modal from "~/components/common/modal.vue";
import RadioGroup from "~/components/common/radio-group.vue";
import TextAreaInput from "~/components/common/text-area-input.vue";
import TextInput from "~/components/common/text-input.vue";
import { useUpdateStoreWebsite } from "~/composables/api/business";
import { useAuthStore } from "~/stores/auth";
import { slugify } from "~/utilities/validations";

const props = defineProps({ modelValue: Boolean, website: Object });
const emit = defineEmits(["update:modelValue", "refresh"]);

const { user } = useAuthStore();

const form = ref({
  hero_title: "",
  hero_subtitle: "",
  hero_images: Array(4).fill(null),
  slug: user?.store?.slug,
  benefits: {
    title: "",
    subtitle: "",
    children: [{ title: "", content: "" }],
  },
  url_type: "default",
});

// Image Preview Handling
const imagePreviews = ref(Array(4).fill(null));

watch(
  () => props.website,
  (newWeb) => {
    if (!newWeb) return;
    form.value = {
      hero_title: newWeb.title,
      hero_subtitle: newWeb.subtitle,
      slug: newWeb.slug,
      benefits: {
        title: newWeb.benefit_page_title,
        subtitle: newWeb.benefit_page_subtitle,
        children: newWeb.pages.length
          ? newWeb.pages.map((x) => ({ id: x.id, title: x.title, content: x.content }))
          : [{ title: "", subtitle: "" }],
      },
      url_type: "default",
      hero_images: Array(4).fill(null),
    };
    imagePreviews.value = [1, 2, 3, 4].map((x) => newWeb[`image${x}`]);
  },
  { deep: true, immediate: true },
);

watch(
  () => form.value.slug,
  (newVal) => {
    if (newVal) {
      const clean = slugify(newVal);
      if (clean !== newVal) {
        form.value.slug = clean;
      }
    }
  },
);

const addBenefit = () => {
  form.value.benefits.children.push({ title: "", content: "" });
};

const removeBenefit = (index) => {
  if (form.value.benefits.children.length > 1) {
    form.value.benefits.children.splice(index, 1);
  }
};

const onFileChange = (event, index) => {
  const file = event.target.files[0];

  if (file) {
    if (imagePreviews.value[index]) {
      URL.revokeObjectURL(imagePreviews.value[index]);
    }

    form.value.hero_images[index] = file;
    imagePreviews.value[index] = URL.createObjectURL(file);
  }
};

const removeImage = (index) => {
  if (imagePreviews.value[index]) {
    URL.revokeObjectURL(imagePreviews.value[index]);
  }

  form.value.hero_images[index] = null;
  imagePreviews.value[index] = null;
};

const onCopy = () => {
  const text = `https://shop.leyyow.com/${form.value.slug}`;
  navigator.clipboard
    .writeText(text)
    .then(() => {
      toast.success("Copied to clipboard!");
    })
    .catch(() => {
      toast.error("Failed to copy.");
    });
};

const { mutate: updateStoreWebsite, isPending } = useUpdateStoreWebsite();

const onSubmit = () => {
  const payload = {
    title: form.value.hero_title,
    subtitle: form.value.hero_subtitle,
    benefit_page_title: form.value.benefits.title,
    benefit_page_subtitle: form.value.benefits.subtitle,
    pages: form.value.benefits.children,
  };

  console.log("PAY", payload);

  const onSuccess = () => {
    toast.success("Website details updated successfully");
    emit("update:modelValue", false);
    emit("refresh");
  };

  const id = user?.store?.website_setting?.id;

  updateStoreWebsite(
    { id, payload, formData: false },
    {
      onSuccess: () => {
        if (form.value.hero_images.filter((x) => x instanceof File).length) {
          const formData = new FormData();
          form.value.hero_images.forEach((file, index) => {
            if (file instanceof File) {
              formData.append(`image${index + 1}`, file);
            }
          });
          updateStoreWebsite({ id, payload: formData, formData: true }, { onSuccess });
        } else {
          onSuccess();
        }
      },
    },
  );
};
</script>

<template>
  <Modal
    :open="modelValue"
    title="Edit Website"
    size="md"
    @update:open="emit('update:modelValue', $event)"
  >
    <form class="flex flex-col gap-3 text-brand-600" @submit.prevent="onSubmit">
      <h4 class="font-medium">Select URL Format</h4>

      <RadioGroup
        v-model="form.url_type"
        :options="[
          { label: 'Default url', value: 'default' },
          { label: 'Custom url (coming soon)', value: 'custom', disabled: true },
        ]"
        dense
      />

      <div>
        <TextInput v-model="form.slug" label="Slug (default url)" required />
        <div :class="['flex gap-2 text-xs mt-1.5 font-medium text-brand-300']">
          <p>
            https://shop.leyyow.com/<span class="text-brand-500 font-semibold">{{
              form.slug
            }}</span>
          </p>
          <button type="button" @click="onCopy">
            <Icon icon="solar:copy-bold-duotone" class="h-4 w-4 text-brand-500" />
          </button>
        </div>
      </div>

      <hr class="border-brand-200 my-4" />

      <h4 class="font-medium">Hero Section</h4>
      <TextInput
        v-model="form.hero_title"
        label="Title"
        placeholder="Shop Smarter, Live Better"
        required
      />

      <TextAreaInput
        v-model="form.hero_subtitle"
        label="Subtitle"
        placeholder="Shop top products and exclusive deals with ease."
        rows="3"
        required
      />

      <!-- Images Section -->
      <div class="flex justify-center gap-1 py-2">
        <div v-for="(image, i) in imagePreviews" :key="i">
          <label :for="'image-' + i">
            <div v-if="image" class="relative w-20 h-20">
              <img
                :src="image"
                alt="Uploaded Image"
                class="h-full w-full rounded-lg object-cover"
              />
              <button
                type="button"
                class="absolute top-0 right-0 text-brand-400 p-0.5 bg-white rounded-bl-lg rounded-tr-lg"
                @click.prevent="removeImage(i)"
              >
                <Icon icon="solar:close-circle-bold-duotone" class="h-4 w-4" />
              </button>
            </div>
            <span
              v-else
              class="h-20 w-20 rounded-lg bg-brand-50 border border-dashed border-brand-200 flex flex-col items-center justify-center text-brand-300"
            >
              <Icon icon="hugeicons:cloud-upload" class="text-brand-500 h-8 w-8" />
            </span>
            <input
              :id="'image-' + i"
              type="file"
              accept="image/*"
              class="hidden"
              @change="onFileChange($event, i)"
            />
          </label>
        </div>
      </div>

      <hr class="border-brand-200 my-4" />

      <h4 class="font-medium">Benefits Section</h4>

      <TextInput
        v-model="form.benefits.title"
        label="Title"
        placeholder="Why Shop With Us?"
        required
      />

      <TextAreaInput
        v-model="form.benefits.subtitle"
        label="Subtitle"
        placeholder="Discover the benefits that make your shopping experience effortless, enjoyable, and rewarding."
        rows="3"
        required
      />

      <div v-for="(item, p) in form.benefits.children" :key="p">
        <h4 class="font-medium text-sm mb-3 mt-4">Benefit {{ p + 1 }}</h4>

        <div class="space-y-2">
          <TextInput
            v-model="item.title"
            label="Title"
            required
            :placeholder="p ? '' : `Fast & Reliable Delivery`"
          />

          <TextAreaInput
            v-model="item.content"
            label="Subtitle"
            required
            :placeholder="
              p
                ? ''
                : `Get your orders quickly with our efficient delivery service, ensuring your items arrive on time, every time`
            "
            rows="3"
          />
        </div>

        <div class="flex justify-between mt-2">
          <AppButton
            v-if="p === form.benefits.children.length - 1"
            variant="text"
            class="!no-underline"
            icon="lets-icons:add-square-duotone"
            label="Add new"
            @click="addBenefit"
          />
          <AppButton
            v-if="form.benefits.children.length > 1"
            icon="solar:trash-bin-trash-bold-duotone"
            variant="text"
            class="!no-underline text-error"
            icon-class="text-error"
            label="Remove"
            @click="removeBenefit(p)"
          />
        </div>
      </div>

      <AppButton type="submit" label="Save Changes" :loading="isPending" class="w-full" />
    </form>
  </Modal>
</template>
