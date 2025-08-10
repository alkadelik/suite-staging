import { createApp } from "vue";
import "./style.css";
import App from "./App.vue";
import router from "./router";
import { createPinia } from "pinia";
import piniaPersist from "pinia-plugin-persistedstate";
import "vue3-toastify/dist/index.css";
import Vue3Toastify from "vue3-toastify";
import { vClickOutside } from "./directives/click-outside";
import { VueQueryPlugin } from "@tanstack/vue-query";
import { vTooltip } from "./directives/tooltip";

const app = createApp(App);

const pinia = createPinia();
pinia.use(piniaPersist);
app.use(pinia);

app.use(Vue3Toastify, {
  autoClose: 7500,
  newestOnTop: true,
  position: "top-right",
});

app.use(VueQueryPlugin);

app.directive("click-outside", vClickOutside);
app.directive("tooltip", vTooltip);

app.use(router).mount("#app");
