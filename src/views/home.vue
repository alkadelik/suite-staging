<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import AppButton from "~/components/common/app-button.vue";
import { PRICINGS } from "~/constants/pricings";
import { FEATURES, SLIDES } from "~/constants/home";

import { Swiper, SwiperSlide } from "swiper/vue";
import "swiper/css";

const router = useRouter();
const activeIndex = ref(0);

const onSlideChange = (swipe) => {
  activeIndex.value = swipe.realIndex;
};
</script>

<template>
  <div
    :style="{ backgroundImage: 'url(/images/hero-bg.png)' }"
    class="bg-cover bg-center h-full p-2"
  >
    <div class="bg-white p-2 rounded-lg shadow-md">
      <header class="w-full">
        <nav class="flex justify-between items-center max-w-screen-xl mx-auto px-2 py-4">
          <RouterLink to="/" class="flex items-center space-x-3">
            <img src="/leyyow_logo.svg" alt="Leyyow Logo" class="h-8" />
          </RouterLink>

          <RouterLink to="/auth/signin" class="font-semibold text-brand-500"> Login </RouterLink>
        </nav>
      </header>
      <section class="my-8 px-2 md:py-16 gap-4 max-w-screen-xl mx-auto">
        <div class="max-w-screen-md">
          <h2
            class="text-4xl md:text-5xl lg:text-7xl font-black text-brand-600 tracking-wide leading-[1.15]"
          >
            Powerful Tools to Grow Your Business
          </h2>
          <p class="text-base md:text-xl text-brand-400 my-4">
            Take your business from expense to profit using our suite of tools to manage your
            production, sales, expenses, and growth campaigns.
          </p>
          <AppButton class="w-full md:w-60" @click="router.push('/auth/signup')">
            Get Started for Free
          </AppButton>
        </div>
      </section>

      <section id="why-leyyow" class="max-w-screen-xl mx-auto py-4 px-2 rounded-b-xl">
        <swiper
          autoplay
          loop
          :pagination="false"
          :breakpoints="{
            640: { slidesPerView: 1, spaceBetween: 10 },
            768: { slidesPerView: 2, spaceBetween: 20 },
            1024: { slidesPerView: 3, spaceBetween: 30 },
          }"
          @slide-change="onSlideChange"
        >
          <swiper-slide v-for="(slide, i) in SLIDES" :key="i">
            <div
              class="h-[400px] rounded-lg p-1 flex flex-col justify-end bg-cover"
              :style="{ backgroundImage: `url(${slide.image})` }"
            >
              <div class="bg-brand-100 rounded-lg">
                <h3 class="text-sm text-brand-400 p-2">{{ slide.title }}</h3>
                <div class="bg-brand-50 text-sm font-medium rounded-md p-2 text-brand-400">
                  {{ slide.description }}
                </div>
              </div>
            </div>
          </swiper-slide>
        </swiper>

        <div class="mt-4 flex gap-1 items-center">
          <span
            v-for="(_, n) in SLIDES.length"
            :key="n"
            :class="['flex h-1 w-9 rounded', activeIndex === n ? 'bg-brand-500' : 'bg-brand-200']"
          />
        </div>
      </section>
    </div>
  </div>

  <div id="features" class="bg-[#051f20]">
    <section class="py-8 max-w-screen-xl mx-auto px-4">
      <div class="max-w-3xl text-white">
        <h2 class="text-3xl md:text-5xl lg:text-6xl font-bold tracking-wide leading-[1.2] mb-4">
          Take your business from expense to profit
        </h2>

        <AppButton class="w-full md:w-60" @click="router.push('/auth/signup')">
          Start free now
        </AppButton>
      </div>

      <div class="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div v-for="feat in FEATURES" :key="feat.title" class="bg-brand-100 rounded-lg">
          <div
            class="p-2 pt-4 h-full flex flex-col justify-end"
            :style="{ backgroundImage: 'url(/images/card-bg.png)' }"
          >
            <img :src="feat.image" class="mx-auto max-h-52" />
            <div class="bg-white rounded-lg p-3 mt-4">
              <h3 class="text-lg font-semibold text-brand-600 mb-2">
                {{ feat.title }}
              </h3>
              <p class="text-base text-brand-400">
                {{ feat.subtitle }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>

  <div id="pricing" class="bg-gradient-to-b from-brand-100 to-white">
    <section class="py-16 max-w-screen-xl mx-auto px-4">
      <h3 class="text-3xl md:text-5xl font-bold w-full md:w-3/5 mb-5">
        Choose the best plan for your <span class="text-brand-500">business.</span>
      </h3>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div v-for="plan in PRICINGS" :key="plan.name" class="px-4 py-6 border rounded-lg bg-white">
          <h3 class="mb-4 text-sm uppercase text-brand-400">{{ plan.name }}</h3>
          <div class="mb-2">
            <span v-if="!plan.price" class="text-4xl font-medium">Free</span>
            <span v-else class="text-4xl font-semibold"
              ><span class="text-xs">&#8358; </span> {{ plan.price.toLocaleString() }}</span
            >
            <span v-if="plan.price" class="text-brand-300">/ Coming soon</span>
          </div>
          <p class="text-brand-300 text-sm mb-4">{{ plan.description }}</p>
          <AppButton
            v-if="!plan.price"
            variant="outlined"
            label="Select Plan"
            class="w-full"
            @click="router.push('/auth/signup')"
          />
          <ul class="mt-4 space-y-4">
            <li v-for="(feature, f) in plan.features" :key="f" class="flex items-start space-x-2">
              <img src="../assets/medal-star.svg" class="h-5 w-5" />
              <span class="text-brand-600 text-sm">{{ feature }}</span>
            </li>
          </ul>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped></style>
