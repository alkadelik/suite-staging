<script setup>
import { Icon } from "@iconify/vue";
import { computed, ref } from "vue";
import AppButton from "~/components/common/app-button.vue";
import LoadingIcon from "~/components/common/loading-icon.vue";
import EditWebsiteModal from "~/components/dashboard/business/edit-website-modal.vue";
import { useGetStoreWebsite } from "~/composables/api/business";
import { useAuthStore } from "~/stores/auth";

const showEdit = ref(false);
const { user } = useAuthStore();
const { data: web, isPending, refetch } = useGetStoreWebsite(user?.store?.website_setting?.id);

const options = { hour: "2-digit", minute: "2-digit", hour12: true };
const currentTime = ref(new Date().toLocaleString("en-NG", options));

const benefitsSection = computed(() => ({
  title: web.value?.benefit_page_title || "Why Shop With Us?",
  subtitle:
    web.value?.benefit_page_subtitle ||
    "Discover the benefits that make your shopping experience effortless, enjoyable, and rewarding.",
  items: web.value?.pages ?? [],
}));

const footerLinks = computed(() => ({
  company: [
    { title: "Shop All", link: "" },
    { title: "Terms & Conditions", link: "" },
    { title: "Return Policy", link: "" },
  ],
  support: [
    { title: "Your Email", link: "" },
    { title: "Your Phone Number", link: "" },
  ],
  socials: [{ title: "Your IG", link: "" }],
}));

// const customerReviews = [
//   {
//     name: "@SarahJ_Reviews",
//     review:
//       "Absolutely love this store! The quality is unmatched, and the delivery was super fast. Highly recommend!",
//   },
//   {
//     name: "@MikeTheShopper",
//     review:
//       "Great experience shopping here. The customer service was top-notch, and the products exceeded my expectations!",
//   },
//   {
//     name: "@LenaLovesFashion",
//     review:
//       "Stylish and affordable! I’ve ordered multiple times, and I’m always impressed. Will definitely be back for more!",
//   },
// ];
</script>

<template>
  <div>
    <header class="flex justify-between gap-2 items-center mb-3">
      <h2 class="text-base font-semibold mb-2">Default theme</h2>
      <AppButton
        variant="outlined"
        icon="ph:pencil-line-duotone"
        label="Edit Website"
        small
        @click="showEdit = true"
      />
    </header>

    <LoadingIcon v-if="isPending" />

    <section v-else class="bg-white text-black border border-brand-200 rounded-lg">
      <div class="p-3 pb-0">
        <div class="flex items-center gap-2 mb-2">
          <span class="uppercase font-bold text-sm">{{ currentTime }}</span>
          <div class="flex-1" />
          <Icon icon="ic:round-wifi" class="h-5 w-5" />
          <Icon icon="f7:battery-100" class="h-5 w-5" />
        </div>
        <p class="bg-gray-200 p-2 rounded-lg text-sm flex items-center gap-2">
          <Icon icon="uim:padlock" class="h-5 w-5" />
          {{ `https://shop.leyyow.com/${web?.slug}` }}
        </p>
      </div>

      <hr class="my-3 border-brand-200" />

      <header class="flex items-center justify-between gap-2 mb-2 px-3">
        <img v-if="false" :src="user?.store?.logo" class="h-5 w-auto" />
        <span v-else class="font-bold text-base text-brand-600">Logo</span>
        <Icon icon="solar:hamburger-menu-bold-duotone" class="h-6 w-6 text-brand-400" />
      </header>

      <section class="p-3">
        <h2 class="font-black text-4xl mb-3">{{ web?.title }}</h2>
        <p class="text-sm text-gray-500">{{ web?.subtitle }}</p>
        <div class="flex gap-2 mt-5">
          <AppButton label="Shop Now!" class="w-1/2 !bg-black" />
          <AppButton label="See Reviews" class="w-1/2 !text-black !bg-gray-200" />
        </div>

        <div class="max-w-full overflow-x-auto py-2.5 mt-2">
          <div class="flex gap-2 w-max">
            <template v-for="v in 4">
              <img
                v-if="web[`image${v}`]"
                :key="v"
                :src="web[`image${v}`]"
                class="h-44 w-52 object-cover rounded-lg"
              />
              <div
                v-else
                :key="v + Date.now()"
                class="flex items-center justify-center h-44 w-52 bg-gray-200 rounded-lg"
              >
                <Icon icon="solar:gallery-send-bold-duotone" class="h-8 w-8 text-brand-300" />
              </div>
            </template>
          </div>
        </div>
      </section>

      <div class="bg-black px-3 py-8 text-white">
        <h2 class="font-bold text-3xl mb-1">{{ benefitsSection.title }}</h2>
        <p class="text-sm text-gray-400">
          {{ benefitsSection.subtitle }}
        </p>

        <div class="space-y-4 mt-4">
          <div
            v-for="(item, i) in benefitsSection.items"
            :key="i"
            class="bg-white/10 rounded-lg p-2.5"
          >
            <Icon icon="uim:box" class="h-4 w-4 text-gray-500" />
            <h4 class="font-medium text-base my-2">{{ item.title }}</h4>
            <p class="text-sm text-gray-400">{{ item.content }}</p>
          </div>
        </div>
      </div>

      <div class="px-3 py-8">
        <h2 class="font-bold text-3xl mb-1">Best-Selling Products You'll Love</h2>
        <p class="text-sm text-gray-400">
          Shop our most popular items, loved by customers like you
        </p>

        <div class="mt-4 grid grid-cols-3 gap-1">
          <div
            v-for="(item, v) in web?.products.slice(0, 6)"
            :key="v"
            class="flex items-center justify-center h-28 bg-gray-200 rounded-lg relative border"
          >
            <img :src="item.images?.[0]?.image" class="h-full w-full rounded-lg object-cover" />
            <!-- <Icon icon="solar:gallery-send-bold-duotone" class="h-8 w-8 text-brand-300" /> -->

            <p
              class="absolute bottom-1 left-1 right-1 bg-white text-center text-sm font-semibold rounded p-0.5 border"
            >
              <span class="text-[10px]">&#8358;</span>{{ Number(item.price).toLocaleString() }}
            </p>
          </div>
        </div>
      </div>

      <!-- <div class="bg-black px-3 py-8 text-white">
        <h2 class="font-bold text-3xl mb-1">What Our Customers Are Saying</h2>
        <div class="space-y-4 mt-4">
          <div
            v-for="item in customerReviews"
            :key="item.name"
            class="bg-white/10 rounded-lg p-2.5"
          >
            <Icon icon="uim:box" class="h-4 w-4 text-gray-500" />
            <p class="text-sm text-gray-300 mt-2 mb-3">
              {{ item.review }}
            </p>
            <p class="text-right text-sm text-gray-500 font-semibold">— {{ item.name }}</p>
          </div>
        </div>
      </div> -->

      <footer class="px-3 py-5 border-t border-brand-200">
        <div class="grid grid-cols-3 gap-1 text-xs">
          <div v-for="key in Object.keys(footerLinks)" :key="key">
            <h4 class="font-bold capitalize mb-2">{{ key }}</h4>
            <ul class="space-y-3 text-gray-500">
              <li v-for="item in footerLinks[key]" :key="item.title" class="font-semibold">
                <a :href="item.link || '#'" target="_blank" rel="noopener noreferrer">
                  {{ item.title }}
                </a>
              </li>
            </ul>
          </div>
        </div>
      </footer>
    </section>

    <!--  -->
    <EditWebsiteModal v-model="showEdit" :website="web" @refresh="refetch" />
  </div>
</template>
