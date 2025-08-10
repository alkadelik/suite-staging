<script setup>
import { Icon } from "@iconify/vue";
import { computed, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { toast } from "vue3-toastify";
import AppButton from "~/components/common/app-button.vue";
import AppIcon from "~/components/common/app-icon.vue";
import Dropdown from "~/components/common/dropdown.vue";
import AddCustomerModal from "~/components/dashboard/customers/add-customer-modal.vue";
import AddExpenseModal from "~/components/dashboard/expenses/add-expense-modal.vue";
import LogoutModal from "~/components/others/logout-modal.vue";
import SuccessModal from "~/components/others/success-modal.vue";
import { useCreateExpense } from "~/composables/api/expense";
import { useCreateCustomer } from "~/composables/api/sales/customers";
import { useAuthStore } from "~/stores/auth";
import { useExpenseStore } from "~/stores/expense";
import { useFeedbackStore } from "~/stores/feedback";
import { useSalesStore } from "~/stores/sales";
import { useOnboardingStore } from "~/stores/onboarding";
import TakeATour from "~/components/dashboard/take-a-tour.vue";
import TakeATourComplete from "~/components/dashboard/take-a-tour-complete.vue";
import { useGetStoreIndustries, useGetStoreLiveStatus } from "~/composables/api/business";
import { updateStoreIndustryOptions } from "~/constants/business";
import StorefrontNotLiveBanner from "~/components/common/storefront-not-live-banner.vue";

const route = useRoute();
const router = useRouter();
const user = computed(() => useAuthStore().user);
const salesStore = useSalesStore();
const expenseStore = useExpenseStore();
const feedbackStore = useFeedbackStore();
const onboardingStore = useOnboardingStore();

const signoutModal = ref(false);

const shouldShowStorefrontBanner = computed(() =>
  ["/dashboard/sales/orders", "/dashboard/sales/inventory"].includes(route.path),
);

const salesLinks = computed(() => [
  { title: "Orders", icon: "BagHappy", to: "/dashboard/sales/orders" },
  { title: "Inventory", icon: "Shop", to: "/dashboard/sales/inventory" },
  { title: "Customers", icon: "User", to: "/dashboard/sales/customers" },
  { title: "PopUps", icon: "MenuBoard", to: "/dashboard/sales/events" },
]);

const eventLinks = computed(() => {
  const id = route.params.id;
  return [
    {
      title: "Inventory",
      icon: "Shop",
      to: `/dashboard/sales/events/${id}/inventory`,
    },
    {
      title: "Sales",
      icon: "BagHappy",
      to: `/dashboard/sales/events/${id}/sales`,
    },
    { title: "Summary", icon: "Building", to: `/dashboard/sales/events/${id}` },
  ];
});

const headerLinks = computed(() => [
  { title: "Sales", icon: "StatusUp", to: "/dashboard/sales/orders" },
  { title: "Expenses", icon: "ReceiptItem", to: "/dashboard/expenses" },
  // { title: "Production", icon: "Building", to: "/dashboard/production" },
  { title: "Reports", icon: "Graph", to: "/dashboard/reports" },
  // { title: "Growth", icon: "PresentationChart", to: "/dashboard/growth" },
]);

const headerActions = computed(() => [
  {
    label: "Profile",
    icon: "UserSquare",
    appendIcon: "ArrowRight2",
    action: () => router.push("/dashboard/profile"),
  },
  {
    label: "Business",
    icon: "ShopAdd",
    appendIcon: "ArrowRight2",
    action: () => router.push("/dashboard/business"),
  },
  {
    label: "Billing",
    icon: "CardTick",
    appendIcon: "ArrowRight2",
    action: () => router.push("/dashboard/billing"),
  },
  // {
  //   label: "Settings",
  //   icon: "Setting2",
  //   appendIcon: "ArrowRight2",
  //   action,
  // },
  // {
  //   label: "Help",
  //   icon: "MessageQuestion",
  //   appendIcon: "ArrowRight2",
  //   action,
  // },
  {
    label: "Logout",
    iconClass: "text-error",
    class: "text-error",
    icon: "Logout",
    action: () => (signoutModal.value = true),
  },
]);

const isActive = (path) => computed(() => route.path.startsWith(path));
const isSalesActive = computed(
  () => route.path.startsWith("/dashboard/sales") && !route.path.split("/events/")?.[1],
);
const requiresEventId = computed(() => route.meta.requiresEventId);
const withBackButton = computed(() => route.meta.withBackButton);
const backIcon = computed(() => route.meta.backIcon);
const hideBottomNav = computed(() => route.meta.hideBottomNav);
const removePadding = computed(() => route.meta.removePadding || false);
const hideAppBar = computed(() => route.meta.hideAppBar);
const hideHeader = computed(() => route.meta.hideHeader || false);
const title = computed(() => route.meta.title);

// Expense Management
const { mutate: createExpense, isPending: loadingExpense } = useCreateExpense();
const onAddExpense = (payload) => {
  createExpense(payload, {
    onSuccess: ({ data }) => {
      expenseStore.setLatest({ id: data.id, timestamp: Date.now() });
      expenseStore.setExpenseModal(false);
      feedbackStore.openSuccessModal({
        title: "Expense Successfully Added",
        subtitle: `Your expense ${data.name?.toUpperCase()} has been recorded successfully`,
        link: `/dashboard/expenses/${data.id}`,
        linkText: "View expense",
      });
    },
  });
};

// Customer Management
const { mutate: createCustomer, isPending: isCreatingCustomer } = useCreateCustomer();
const handleAddCustomer = (payload) => {
  createCustomer(payload, {
    onSuccess: ({ data }) => {
      salesStore.addCustomer({ ...data.customer, newest: true, timestamp: Date.now() });
      salesStore.setLatestCustomer({ id: data.customer.id, timestamp: Date.now() });
      salesStore.setCustomerModal(false);
      const { first_name, last_name, id } = data.customer;
      feedbackStore.openSuccessModal({
        title: "Customer Successfully Added",
        subtitle: `Your customer ${(first_name + " " + last_name).trim().toUpperCase()} has been added successfully`,
        link: `/dashboard/sales/customers/${id}`,
        linkText: "View customer",
      });
    },
  });
};

// const action = () => toast("Coming soon");

// Floating Action Button Menu
const fabMenuItems = computed(() => [
  {
    label: "New Product",
    icon: "Box1",
    action: () => router.push("/dashboard/sales/inventory/create"),
    isDisabled: onboardingStore.createFirstOrder,
  },
  {
    label: "New Customer",
    icon: "User",
    action: () => salesStore.setCustomerModal(true),
    isDisabled: onboardingStore.createFirstOrder,
  },
  {
    label: "New Order",
    icon: "BagHappy",
    action: () => router.push("/dashboard/sales/orders/new"),
    isDisabled: false,
  },
  {
    label: "New Expense",
    icon: "ReceiptItem",
    action: () => expenseStore.setExpenseModal(true),
    isDisabled: onboardingStore.createFirstOrder,
  },
  {
    label: "New PopUp",
    icon: "MenuBoard",
    action: () => router.push("/dashboard/sales/events/new"),
    isDisabled: onboardingStore.createFirstOrder,
  },
]);

const onCopy = () => {
  const text = `https://shop.leyyow.com/${user.value?.store.slug}`;
  navigator.clipboard
    .writeText(text)
    .then(() => {
      toast.success("Copied to clipboard!");
    })
    .catch(() => {
      toast.error("Failed to copy.");
    });
};

const { data: storeIndustries } = useGetStoreIndustries();

watch(storeIndustries, (newIndustries) => {
  if (newIndustries) {
    updateStoreIndustryOptions(newIndustries);
  }
});

const { data: storeLiveStatus } = useGetStoreLiveStatus(user.value?.store.slug);

watch(storeLiveStatus, (status) => {
  if (status?.is_live) {
    onboardingStore.toggleStoreNotLiveBanner(false);
    onboardingStore.toggleStoreIsLive(true);
  } else {
    onboardingStore.toggleStoreNotLiveBanner(true);
    onboardingStore.toggleStoreIsLive(false);
  }
});
</script>

<template>
  <div class="h-screen flex flex-col bg-brand-100">
    <!-- onboarding  -->
    <TakeATour v-if="onboardingStore.takeATour" :start-tour="onboardingStore.takeATour" />
    <TakeATourComplete
      v-if="onboardingStore.takeATourComplete"
      :start-tour="onboardingStore.takeATourComplete"
    />

    <!-- Header (App Bar) -->
    <header v-if="!hideHeader" class="bg-brand-50 sticky top-0 z-20">
      <div v-if="hideAppBar" class="flex justify-end px-4 py-2">
        <AppButton
          icon="mdi:logout"
          variant="outlined"
          small
          class="!text-error !bg-error/10"
          icon-class="text-error"
          @click="signoutModal = true"
        />
      </div>
      <template v-else>
        <div
          v-if="withBackButton"
          class="flex items-center gap-3 py-2 px-4"
          :class="{ 'flex-row-reverse': backIcon }"
        >
          <AppButton
            variant="text"
            :icon="backIcon || 'solar:square-arrow-left-bold-duotone'"
            small
            icon-class="!h-7 !w-7 !text-brand-400"
            @click="router.go(-1)"
          />
          <h2 class="text-lg font-semibold flex-1">{{ title }}</h2>
        </div>
        <template v-else>
          <div class="flex items-center justify-between px-4 py-2">
            <RouterLink to="/dashboard/sales/orders">
              <img src="/leyyow_logo.svg" class="h-6" alt="Logo" />
            </RouterLink>
            <Dropdown
              :items="headerActions"
              menu-class="top-full right-0 origin-top-right !min-w-52"
            >
              <template #preprend>
                <div class="flex items-center gap-2 py-2 px-2">
                  <img
                    v-if="user?.store?.logo"
                    :src="user.store.logo"
                    class="h-10 w-10 rounded-md bg-brand-50 border border-brand-200 object-cover"
                  />
                  <span
                    v-else
                    class="h-8 w-8 rounded-md bg-brand-200 flex items-center justify-center"
                  >
                    <Icon icon="solar:gallery-send-bold-duotone" class="text-brand-500 h-6 w-6" />
                  </span>
                  <div class="text-sm truncate">
                    <h3>{{ user?.store.store_name }}</h3>
                    <div class="flex gap-2 text-xs mt-1.5 font-medium text-brand-300">
                      <p class="truncate">{{ "shop.leyyow.com/" + user?.store.slug }}</p>
                      <button type="button" @click="onCopy">
                        <AppIcon name="Copy" size="16" class="text-brand-500" />
                      </button>
                    </div>
                  </div>
                </div>
              </template>
              <template #label="{ open }">
                <AppIcon :name="open ? 'CloseCircle' : 'HambergerMenu'" :size="28" />
              </template>
            </Dropdown>
          </div>
          <nav v-if="!requiresEventId" class="flex w-full border-y border-brand-200">
            <component
              :is="['Expenses', 'Sales', 'Reports'].includes(link.title) ? 'RouterLink' : 'span'"
              v-for="link in headerLinks"
              :key="link.title"
              :to="link.to"
              :class="[
                'py-2 px-2 text-sm text-center border-r border-brand-200 last:border-0 flex items-center gap-0.5 justify-center',
                isActive(link.to).value ||
                (link.title === 'Home' && route.path === link.to) ||
                (isSalesActive && link.title === 'Sales')
                  ? 'text-brand-500 bg-white flex-1' // flex-none whitespace-nowrap -- bring back when Production & Growth is ready
                  : 'text-brand-300 flex-1', // flex-1 truncate -- bring back when Production & Growth is ready
              ]"
            >
              <AppIcon :name="link.icon" :size="20" />
              <span class="truncate">{{ link.title }}</span>
            </component>
          </nav>
        </template>
      </template>
    </header>

    <!-- Main content area -->
    <main class="flex-1 overflow-auto" :class="removePadding ? '' : 'px-2.5 py-4 sm:p-4'">
      <StorefrontNotLiveBanner
        v-if="onboardingStore.showStoreNotLiveBanner && shouldShowStorefrontBanner"
      />
      <router-view />
    </main>

    <!-- Bottom Navbar (for small screens) -->
    <nav
      v-if="!withBackButton && !hideBottomNav"
      class="bg-brand-100 border-t border-brand-200 sticky bottom-0 w-full"
    >
      <div
        class="flex p-2 h-14"
        :class="{
          'justify-around': isSalesActive || requiresEventId,
          'justify-center': !isSalesActive || !requiresEventId,
        }"
      >
        <template v-if="isSalesActive || requiresEventId">
          <RouterLink
            v-for="link in isSalesActive ? salesLinks.slice(0, 2) : eventLinks"
            :key="link.title"
            :to="link.to"
            :class="[
              'flex flex-col items-center gap-0.5',
              isActive(link.to).value && !['Dashboard', 'Summary'].includes(link.title)
                ? 'text-brand-500'
                : ['Dashboard', 'Summary'].includes(link.title) && route.path === link.to
                  ? 'text-brand-500'
                  : 'text-brand-300',
            ]"
          >
            <AppIcon :name="link.icon" />
            <span class="text-xs">{{ link.title }}</span>
          </RouterLink>
        </template>
        <!--  FAB -->
        <Dropdown v-if="!requiresEventId" :items="fabMenuItems" menu-class="bottom-full -right-10">
          <template #label>
            <AppButton class="!rounded-2xl border-4 border-brand-200 !w-10 !h-10" small>
              <AppIcon name="Add" type="linear" />
            </AppButton>
          </template>
        </Dropdown>
        <!--  -->
        <template v-if="isSalesActive">
          <RouterLink
            v-for="link in salesLinks.slice(2)"
            :key="link.title"
            :to="link.to"
            :class="[
              'flex flex-col items-center space-y-1',
              isActive(link.to).value && link.title !== 'Production'
                ? 'text-brand-500'
                : link.title === 'Production' && route.path === link.to
                  ? 'text-brand-500'
                  : 'text-brand-300',
            ]"
          >
            <AppIcon :name="link.icon" />
            <span class="text-xs">{{ link.title }}</span>
          </RouterLink>
        </template>
      </div>
    </nav>

    <!--  -->
    <AddExpenseModal
      v-model="expenseStore.showExpenseModal"
      :loading="loadingExpense"
      @submit="onAddExpense"
    />
    <AddCustomerModal
      v-model="salesStore.showCustomerModal"
      :loading="isCreatingCustomer"
      @submit="handleAddCustomer"
    />
    <!--  -->
    <LogoutModal v-model="signoutModal" />
    <SuccessModal />
  </div>
</template>
