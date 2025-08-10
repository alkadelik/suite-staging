import { createRouter, createWebHistory } from "vue-router";
import { useAuthStore } from "./stores/auth";
import { toast } from "vue3-toastify";

const routes = [
  {
    path: "/",
    component: () => import("./layouts/default.vue"),
    children: [
      { path: "", component: () => import("./views/home.vue") },
      { path: ":pathMatch(.*)*", component: () => import("./views/404.vue") },
    ],
  },
  {
    path: "/auth",
    component: () => import("./layouts/auth.vue"),
    children: [
      {
        path: "signin",
        component: () => import("./views/auth/signin.vue"),
        meta: { title: "Sign In" },
      },
      {
        path: "signup",
        component: () => import("./views/auth/signup.vue"),
        meta: { title: "Sign Up" },
      },
      {
        path: "forgot-password",
        component: () => import("./views/auth/forgot-password.vue"),
        meta: { title: "Forgot Password" },
      },
      {
        path: "reset-password",
        component: () => import("./views/auth/reset-password.vue"),
        meta: { title: "Reset Password" },
      },
      {
        path: "verify-email",
        component: () => import("./views/auth/verify-email.vue"),
        meta: { title: "Verify Account" },
      },
      {
        path: "confirm-email",
        component: () => import("./views/auth/confirm-email.vue"),
        meta: { title: "Confirm Email Address", showImageHeader: false, requiresAuth: true },
      },
      { path: ":pathMatch(.*)*", component: () => import("./views/404.vue") },
    ],
  },
  {
    path: "/dashboard",
    component: () => import("./layouts/dashboard.vue"),
    children: [
      {
        path: "",
        component: () => import("./views/dashboard/overview.vue"),
        meta: { title: "Dashboard" },
      },
      {
        path: "create-store",
        component: () => import("./views/dashboard/create-store.vue"),
        meta: { title: "Create Store", hideAppBar: true, hideBottomNav: true },
      },
      {
        path: "store-created",
        component: () => import("./views/dashboard/store-created.vue"),
        meta: { title: "Create Store", hideAppBar: true, hideBottomNav: true },
      },
      {
        path: "setup-website",
        component: () => import("./views/dashboard/setup-website.vue"),
        meta: { title: "Create Store", hideAppBar: true, hideBottomNav: true, hideHeader: true },
      },
      {
        path: "website-setup-complete",
        component: () => import("./views/dashboard/website-setup-complete.vue"),
        meta: { title: "Create Store", hideAppBar: true, hideBottomNav: true, hideHeader: true },
      },
      {
        path: "profile",
        component: () => import("./views/dashboard/profile.vue"),
        meta: { title: "Profile", withBackButton: true },
      },
      {
        path: "billing",
        component: () => import("./views/dashboard/billing.vue"),
        meta: { title: "Billing", withBackButton: true },
      },
      {
        path: "reports",
        children: [
          {
            path: "",
            component: () => import("./views/dashboard/report/index.vue"),
            meta: { title: "Reports" },
          },
          {
            path: "eod-report",
            name: "eod-report",
            component: () => import("./views/dashboard/report/endofday.vue"),
            meta: { title: "Sales Report", withBackButton: true },
          },
          {
            path: "monthly-report",
            name: "monthly-report",
            component: () => import("./views/dashboard/report/monthly.vue"),
            meta: { title: "Sales Report", withBackButton: true },
          },
        ],
      },
      {
        path: "sales",
        children: [
          {
            path: "",
            component: () => import("./views/dashboard/sales/sales.vue"),
            meta: { title: "Sales" },
          },
          {
            path: "orders",
            children: [
              {
                path: "",
                component: () => import("./views/dashboard/sales/orders/orders.vue"),
                meta: { title: "Orders" },
              },
              {
                path: "new",
                component: () => import("./views/dashboard/sales/orders/new.vue"),
                meta: {
                  title: "New Order",
                  withBackButton: true,
                  backIcon: "solar:close-circle-bold-duotone",
                },
              },
            ],
          },
          {
            path: "customers",
            component: () => import("./views/dashboard/sales/customers/customers.vue"),
            meta: { title: "Customers" },
          },
          {
            path: "customers/:id",
            component: () => import("./views/dashboard/sales/customers/single.vue"),
            meta: { title: "Customer details", withBackButton: true },
          },
          {
            path: "inventory",
            component: () => import("./views/dashboard/sales/inventory/products.vue"),
            meta: { title: "Inventory" },
          },
          {
            path: "inventory/:id",
            component: () => import("./views/dashboard/sales/inventory/single.vue"),
            meta: { title: "Product Details", withBackButton: true },
          },
          {
            path: "inventory/create",
            component: () => import("./views/dashboard/sales/inventory/create.vue"),
            meta: {
              title: "Add New Product",
              withBackButton: true,
              backIcon: "solar:close-circle-bold-duotone",
            },
          },
          {
            path: "inventory/edit",
            component: () => import("./views/dashboard/sales/inventory/create.vue"),
            meta: { title: "Edit Product", withBackButton: true },
          },
          // events submodule
          {
            path: "events",
            children: [
              {
                path: "",
                component: () => import("./views/dashboard/events/index.vue"),
                meta: { title: "My PopUps" },
              },
              {
                path: ":id",
                component: () => import("./views/dashboard/events/[id]/index.vue"),
                meta: { title: "PopUp Summary", requiresEventId: true },
              },
              {
                path: ":id/sales",
                component: () => import("./views/dashboard/events/[id]/sales.vue"),
                meta: { title: "PopUp Sales", requiresEventId: true },
              },
              {
                path: ":id/inventory",
                component: () => import("./views/dashboard/events/[id]/inventory.vue"),
                meta: { title: "PopUp Inventory", requiresEventId: true },
              },
              {
                path: ":id/inventory/add-product",
                component: () => import("./views/dashboard/events/[id]/add-product.vue"),
                meta: { title: "Add Product - PopUp", withBackButton: true },
              },
              {
                path: "new",
                component: () => import("./views/dashboard/events/new.vue"),
                meta: {
                  title: "Create PopUp",
                  withBackButton: true,
                  backIcon: "solar:close-circle-bold-duotone",
                },
              },
            ],
          },
        ],
      },
      // expense module
      {
        path: "expenses",
        component: () => import("./views/dashboard/expenses/expenses.vue"),
        meta: { title: "Expenses" },
      },
      {
        path: "expenses/:id",
        component: () => import("./views/dashboard/expenses/single-expense.vue"),
        meta: { title: "Expense details" },
      },
      //
      // ======== MENU => profile, settings, business
      //
      {
        path: "business",
        children: [
          {
            path: "",
            component: () => import("./views/dashboard/business/index.vue"),
            meta: { title: "Business", withBackButton: true },
          },
          {
            path: "info",
            component: () => import("./views/dashboard/business/info.vue"),
            meta: { title: "Store Information", withBackButton: true },
          },
          {
            path: "website",
            component: () => import("./views/dashboard/business/website.vue"),
            meta: { title: "Business Website", withBackButton: true },
          },
          {
            path: "shipping",
            component: () => import("./views/dashboard/business/shipping.vue"),
            meta: { title: "Business / Shipping", withBackButton: true, removePadding: true },
          },
          {
            path: "operations",
            component: () => import("./views/dashboard/business/operations.vue"),
            meta: { title: "Business Operations", withBackButton: true },
          },
          {
            path: "bank-account",
            component: () => import("./views/dashboard/business/settlement-account.vue"),
            meta: { title: "Bank Account", withBackButton: true },
          },
          {
            path: "delivery-options",
            component: () => import("./views/dashboard/business/delivery-options.vue"),
            meta: { title: "Delivery Options", withBackButton: true },
          },
          {
            path: "kyc",
            component: () => import("./views/dashboard/business/kyc.vue"),
            meta: { title: "KYC setup", withBackButton: true },
          },
          {
            path: "staff-roles",
            component: () => import("./views/dashboard/business/staff-roles.vue"),
            meta: { title: "Staff & Users (Roles)", withBackButton: true },
          },
        ],
      },
      // Catch all 404
      { path: ":pathMatch(.*)*", component: () => import("./views/404.vue") },
    ],
    meta: { requiresAuth: true },
  },
  // no layout
  {
    path: "/pay/:id",
    component: () => import("./views/payment-link.vue"),
  },
];

const router = createRouter({
  history: createWebHistory(),
  scrollBehavior() {
    return { left: 0, top: 0 };
  },
  routes,
});

router.beforeEach((to, _, next) => {
  const authStore = useAuthStore();
  const { isAuthenticated, user } = authStore;
  const { requiresAuth } = to.meta || {};

  // 1. Force unconfirmed users to /auth/confirm-email unless already there
  if (
    isAuthenticated &&
    user &&
    user.email_confirmed === false &&
    to.path !== "/auth/confirm-email"
  ) {
    return next({ path: "/auth/confirm-email" });
  }

  // 2. Prevent unauthenticated access to protected routes
  if (requiresAuth && !isAuthenticated) {
    next({ path: "/auth/signin", query: { redirect: to.fullPath } });
    setTimeout(() => {
      toast.error("No active session found. Please sign in to continue.");
    }, 100);
    return;
  }

  // 3. Redirect authenticated users away from auth routes
  if (
    isAuthenticated &&
    !requiresAuth &&
    !to.path.startsWith("/dashboard") &&
    !to.path.startsWith("/pay")
  ) {
    next({ path: "/dashboard/sales/orders" });
    setTimeout(() => {
      toast.info("Active session found. You are already signed in.");
    }, 100);
    return;
  }

  // 4. Require store creation after auth & confirmation
  if (
    isAuthenticated &&
    user &&
    user.email_confirmed &&
    !user.store?.id &&
    to.path !== "/dashboard/create-store"
  ) {
    return next({ path: "/dashboard/create-store" });
  }

  if (
    isAuthenticated &&
    user &&
    user.has_settlement_account &&
    to.path === "/dashboard/setup-website" &&
    to.query.step === "1"
  ) {
    return next({ path: "/dashboard/setup-website", query: { step: "2" } });
  }

  // ✅ Let everything else pass
  next();
});

export default router;
