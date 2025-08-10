import { useMutation, useQuery } from "@tanstack/vue-query";
import { apiRequest, defaultQueryOptions } from "./api";

/** Fetch a store's staff list */
export function useGetAllStaff(storeId) {
  return useQuery({
    queryKey: ["storeStaff", storeId],
    queryFn: () => apiRequest("get", `/account/stores/${storeId}/users/staff`),
    ...defaultQueryOptions(!!storeId),
  });
}

/** Fetch all store roles */
export function useGetAllRoles(storeId) {
  return useQuery({
    queryKey: ["storeRoles", storeId],
    queryFn: () => apiRequest("get", `/account/stores/${storeId}/roles`),
    ...defaultQueryOptions(!!storeId),
  });
}

/** Invite a staff */
export function useInviteStaff() {
  return useMutation({
    mutationKey: ["inviteStaff"],
    mutationFn: (payload) => apiRequest("post", "/account/invite/", payload),
  });
}
