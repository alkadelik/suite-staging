import { useMutation, useQuery } from "@tanstack/vue-query";
import api, { apiRequest } from "./api";

export function useLoginApi() {
  return useMutation({
    mutationFn: async (payload) => {
      const { data } = await api.post("/account/get_auth_token/", payload);
      return data;
    },
  });
}

export function useRegisterApi() {
  return useMutation({
    mutationFn: (body) => apiRequest("post", "/account/signup/", body),
  });
}

export function useForgotPasswordApi() {
  return useMutation({
    mutationFn: (body) => apiRequest("post", "/account/forgot-password/", body),
  });
}

export function useResetPasswordApi() {
  return useMutation({
    mutationFn: (body) => apiRequest("post", "/account/reset-password/", body),
  });
}

export function useChangePasswordApi() {
  return useMutation({
    mutationFn: (body) => apiRequest("post", "/account/change-password/", body),
  });
}

export function useLogoutApi() {
  return useMutation({
    mutationFn: async () => {
      const { data } = await api.post("/account/logout/", {});
      return data;
    },
  });
}

export function useGetProfile() {
  return useQuery({
    queryKey: ["auth_me"],
    queryFn: async () => {
      const { data } = await api.get("/account/user/basic-info/");
      return data;
    },
  });
}

export function useUpdateProfile() {
  return useMutation({
    mutationFn: (body) => apiRequest("put", "/account/user/basic-info/", body),
  });
}

export function useConfirmEmail() {
  return useMutation({
    mutationFn: (body) => apiRequest("post", "/account/verify-email/", body),
  });
}

export function useConfirmNewEmail() {
  return useMutation({
    mutationFn: (body) => apiRequest("post", "/account/verify-new-email/", body),
  });
}

export function useChangeEmail() {
  return useMutation({
    mutationFn: (body) => apiRequest("post", "/account/update-email/", body),
  });
}

export function useResendVerificationCode() {
  return useMutation({
    mutationFn: (body) => apiRequest("post", "/account/resend-verification/", body),
  });
}

export function useSetupShippingProfile() {
  return useMutation({
    mutationKey: ["setupShippingProfile"],
    mutationFn: (body) => apiRequest("post", "/shipping/accounts/setup/", body),
  });
}

export function useGetCouriers() {
  return useQuery({
    queryKey: ["getCouriers"],
    queryFn: async () => {
      const { data } = await api.get("/shipping/couriers/");
      return data;
    },
  });
}

export function useUpdateShippingProfile() {
  return useMutation({
    mutationFn: (body) => apiRequest("patch", "/shipping/accounts/update/", body),
  });
}

export function useGetShippingProfile() {
  return useQuery({
    queryKey: ["getShippingProfile"],
    queryFn: async () => {
      const { data } = await api.get("/shipping/accounts/me/");
      return data;
    },
    staleTime: Infinity, // Never considered stale
    cacheTime: Infinity, // Cache it forever
    retry: false, // Do not retry on failure
    refetchOnWindowFocus: false, // Don't refetch on focus
    refetchOnMount: false, // Don't refetch on mount
    refetchOnReconnect: false, // Don't refetch on reconnect
    enabled: true, // Still run once on initial mount
  });
}

export function useUpdateKycInfo() {
  return useMutation({
    mutationKey: ["updateKycInfo"],
    mutationFn: (body) =>
      apiRequest("put", "/account/user/basic-info/", body, {
        "Content-Type": "multipart/form-data",
      }),
  });
}
