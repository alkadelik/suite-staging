import { useQuery, useMutation } from "@tanstack/vue-query";
import { apiRequest, defaultQueryOptions } from "./api";

/** Fetch supported banks */
export function useGetSupportedBanks(enabled) {
  return useQuery({
    queryKey: ["supportedBanks"],
    queryFn: () => apiRequest("get", "/inventory/banks/supported-banks/"),
    ...defaultQueryOptions(enabled),
  });
}

/** resolve a bank account */
export function useResolveBankAccount() {
  return useMutation({
    mutationKey: ["resolveAccount"],
    mutationFn: (payload) => apiRequest("post", "/inventory/banks/resolve-account/", payload),
  });
}

/** create a bank account */
export function useCreateBankAccount() {
  return useMutation({
    mutationKey: ["createBankAccount"],
    mutationFn: (payload) => apiRequest("post", "/inventory/banks/", payload),
  });
}

/** Fetch store's bank account */
export function useGetUserBankAccounts() {
  return useQuery({
    queryKey: ["getBanks"],
    queryFn: () => apiRequest("get", "/inventory/banks/"),
    ...defaultQueryOptions(),
  });
}

/** delete a bank account */
export function useDeleteBankAccount() {
  return useMutation({
    mutationKey: ["deleteBankAccount"],
    mutationFn: (id) => apiRequest("delete", `/inventory/banks/${id}/`),
  });
}

/** Fetch a single store's details */
export function useGetStoreDetails(id) {
  return useQuery({
    queryKey: ["storeDetails", id],
    queryFn: () => apiRequest("get", `/account/store/update/${id}/`),
    ...defaultQueryOptions(!!id),
  });
}

/** create a store */
export function useCreateStoreApi() {
  return useMutation({
    mutationKey: ["createStore"],
    mutationFn: (body) => apiRequest("post", `/account/stores/`, body),
  });
}

/** updates a store details */
export function useUpdateStoreDetails() {
  return useMutation({
    mutationKey: ["updateStoreDetails"],
    mutationFn: ({ id, payload, noImage }) =>
      apiRequest(
        "patch",
        `/account/store/update/${id}/`,
        payload,
        noImage ? null : { "Content-Type": "multipart/form-data" },
      ),
  });
}

/** Fetch a single store's website */
export function useGetStoreWebsite(id) {
  return useQuery({
    queryKey: ["storeWebsite"],
    queryFn: () => apiRequest("get", `/account/store-website/${id}/`),
    ...defaultQueryOptions(!!id),
  });
}

/** updates a store website */
export function useUpdateStoreWebsite() {
  return useMutation({
    mutationKey: ["updateStoreWebsite"],
    mutationFn: ({ id, payload, formData }) =>
      apiRequest(
        "put",
        `/account/store-website/${id}/`,
        payload,
        formData ? { "Content-Type": "multipart/form-data" } : null,
      ),
  });
}

/** Fetch store's industries */
export function useGetStoreIndustries() {
  return useQuery({
    queryKey: ["storeIndustries"],
    queryFn: () => apiRequest("get", "/account/industries/"),
    ...defaultQueryOptions(),
  });
}

export function useGetStoreLiveStatus(slug) {
  return useQuery({
    queryKey: ["storeLiveStatus", slug],
    queryFn: () => apiRequest("get", `/account/store/${slug}/live-status/`),
    ...defaultQueryOptions(!!slug),
  });
}
