<script setup>
import AppButton from "~/components/common/app-button.vue";
import { useRouter } from "vue-router";

const router = useRouter();
</script>

<template>
  <main>
    <RouterView />
  </main>

  <footer class="bg-[#051f20] text-brand-200">
    <div
      :style="{ backgroundImage: 'url(/images/footer-img.png)' }"
      class="py-16 px-4 text-left md:text-center"
    >
      <h2 class="text-4xl sm:text-5xl font-semibold mb-4 tracking-wide">
        Take Control of Your Business!
      </h2>
      <AppButton @click="router.push('/auth/signup')"> Get Started </AppButton>
    </div>

    <div class="max-w-screen-xl mx-auto py-6 px-4">
      <div class="flex justify-between text-sm">
        <div class="text-left flex flex-col gap-3">
          <a href="mailto:hello@leyyow.com" class="text-brand-300">hello@leyyow.com</a>
          <a
            href="https://www.instagram.com/leyyow_app"
            class="text-brand-300 hover:underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            IG: @leyyow_app
          </a>
        </div>
        <div class="text-right flex flex-col items-end gap-3">
          <a
            href="https://leyyow.notion.site/Refund-policy-162f3934f3148085a337fc0d3cbffb99?pvs=4"
            class="text-brand-300 hover:underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            Terms & Conditions
          </a>
          <a
            href="https://leyyow.notion.site/faq?pvs=4"
            class="text-brand-300 hover:underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            Help & FAQs
          </a>
        </div>
      </div>
    </div>
  </footer>
</template>
