import axios from "axios";
import { useAuthStore } from "~/stores/auth";
import { toast } from "vue3-toastify";
import { useRoute } from "vue-router";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

// Create an Axios instance with interceptors
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
});

// Attach access token to each request
api.interceptors.request.use(
  (config) => {
    const authStore = useAuthStore();
    if (authStore.accessToken) {
      config.headers.Authorization = `Bearer ${authStore.accessToken}`;
    }
    // storeId to the headers
    // const storeID = authStore.user?.store?.id;
    // if (storeID) config.headers.store_id = storeID;
    return config;
  },
  (error) => Promise.reject(error),
);

// Handle 401 errors & refresh token
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const authStore = useAuthStore();
    if (error.response?.status === 401 && authStore.refreshToken) {
      try {
        const newToken = await refreshToken(authStore);
        error.config.headers.Authorization = `Bearer ${newToken}`;
        return api(error.config); // Retry the original request
      } catch {
        authStore.logout();
        window.location.reload(); // Redirect to login page
      }
    }
    handleApiError(error);
    return Promise.reject(error);
  },
);

// Refresh Token Logic
async function refreshToken(authStore) {
  try {
    const response = await axios.post(`${API_BASE_URL}/account/token/refresh/`, {
      refresh: authStore.refreshToken,
    });
    const { access, refresh } = response.data;
    authStore.setAuth(access, refresh, authStore.user);
    return access;
  } catch (error) {
    console.error("Session expired, login again");
    authStore.logout();
  }
}

// Handle API errors globally
function handleApiError(error) {
  let route = useRoute();
  // fallback to window.location if vue's useRoute is not available
  if (!route) {
    route = {
      path: window.location.pathname,
      query: Object.fromEntries(new URLSearchParams(window.location.search)),
    };
  }

  console.error("API Error:", error);

  const { code, response } = error;
  const data = response?.data ?? {};
  const errors = data.errors || data; // fallback to root-level fields if `errors` is missing
  const message = data.message;

  let nestedVal = null;

  if (typeof errors === "object" && errors !== null) {
    const entries = Object.entries(errors);
    if (entries.length) {
      const [key, value] = entries[0];

      // Handle: "field": ["This field may not be null."]
      if (Array.isArray(value) && typeof value[0] === "string") {
        nestedVal = value[0].includes("required") ? `${key}: ${value[0]}` : value[0];
      }

      // Handle: "field": "Some error"
      else if (typeof value === "string") {
        nestedVal = value.includes("required") ? `${key}: ${value}` : value;
      }

      // Handle: nested object error like [ {}, { field: "error" } ]
      else if (
        Array.isArray(value) &&
        value.length &&
        typeof value[1] === "object" &&
        value[1] !== null
      ) {
        const nestedEntries = Object.entries(value[1]);
        if (nestedEntries.length) {
          nestedVal = `${nestedEntries[0][0]}: ${nestedEntries[0][1]}`;
        }
      }
    }
  }

  const errMsg =
    code === "ERR_NETWORK"
      ? "Network Error: Unable to reach the server"
      : nestedVal || message || "Oops! Something went wrong.";

  if (
    (route.path === "/auth/setup-website" &&
      route.query.step === "2" &&
      route.query.shipbubble === "false") ||
    (route.path === "/auth/setup-website" && route.query.step === "1")
  ) {
    return;
  }

  toast.error(errMsg);
}

export const defaultQueryOptions = (enabled = true) => ({
  select: (response) => response.data || response,
  enabled,
  retry: false,
  refetchOnWindowFocus: false,
});

export const apiRequest = async (method, url, payload = null, headers = null) => {
  const { data } = await api[method](url, payload, headers ? { headers } : null);
  return data;
};

export default api;
