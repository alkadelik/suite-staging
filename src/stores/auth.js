import { defineStore } from "pinia";
import { ref, computed } from "vue";
import { useRouter } from "vue-router";
import { useSalesStore } from "./sales";

export const useAuthStore = defineStore(
  "auth",
  () => {
    const accessToken = ref(null);
    const refreshToken = ref(null);
    const user = ref(null);
    const router = useRouter();
    const { resetSalesStore } = useSalesStore();
    const userEmail = ref("");

    const isAuthenticated = computed(() => !!accessToken.value);

    const setUserEmail = (email) => {
      userEmail.value = email;
    };

    const setEmailConfirmed = () => {
      user.value.email_confirmed = true;
    };

    // Set tokens & user info
    const setAuth = (token, refresh, userInfo) => {
      accessToken.value = token;
      refreshToken.value = refresh;
      user.value = { ...userInfo, store: userInfo.store || {} }; // Ensure store is initialized
    };

    const updateUserStore = (payload) => {
      user.value = { ...user.value, store: payload };
    };

    const updateHasSettlementAccount = (val) => {
      user.value = { ...user.value, has_settlement_account: val };
    };

    // Logout user and redirect to login page
    const logout = () => {
      accessToken.value = null;
      refreshToken.value = null;
      user.value = null;
      resetSalesStore();
      localStorage.clear();
      userEmail.value = "";
      router.push("/auth/signin"); // Redirect to login page
    };

    return {
      accessToken,
      refreshToken,
      user,
      isAuthenticated,
      userEmail,
      setEmailConfirmed,
      setUserEmail,
      setAuth,
      updateUserStore,
      updateHasSettlementAccount,
      logout,
    };
  },
  {
    persist: true, // Enables state persistence
  },
);
