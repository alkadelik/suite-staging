import { useQuery, useMutation } from "@tanstack/vue-query";
import api, { defaultQueryOptions } from "../api";

/** Fetch customer statistics */
export function useGetCustomerStats(params = {}) {
  return useQuery({
    queryKey: ["customerStats", params],
    queryFn: async ({ queryKey }) => {
      const [, queryParams] = queryKey;
      const { data } = await api.get("/account/customer/stats/", { params: queryParams });
      return data;
    },
    select: (response) => response.data,
    retry: false,
    refetchOnWindowFocus: false,
  });
}

/** Fetch inventory customers */
export function useGetCustomers(params = {}) {
  return useQuery({
    queryKey: ["customers", params],
    queryFn: async ({ queryKey }) => {
      const [, queryParams] = queryKey;
      const { data } = await api.get("/account/customer/", { params: queryParams });
      return data;
    },
    ...defaultQueryOptions,
    select: (response) => response.data,
  });
}

/** Fetch a single customer */
export function useGetSingleCustomer(id) {
  return useQuery({
    queryKey: ["customerById", id],
    queryFn: async ({ queryKey }) => {
      const [, cusID] = queryKey;
      const { data } = await api.get(`/account/customer/${cusID}/`);
      return data;
    },
    ...defaultQueryOptions,
    select: (response) => response.data,
  });
}

/** Bulk upload customers */
export function useBulkUploadCustomers() {
  return useMutation({
    mutationKey: ["bulkUploadCustomers"],
    mutationFn: async (formData) => {
      const { data } = await api.post("/account/customer/create/bulk/", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return data;
    },
  });
}

/** Create a new customer */
export function useCreateCustomer() {
  return useMutation({
    mutationKey: ["createCustomer"],
    mutationFn: async (payload) => {
      const { data } = await api.post("/account/customer/create/", payload);
      return data;
    },
  });
}

/** Update an existing customer */
export function useUpdateCustomer() {
  return useMutation({
    mutationKey: ["updateCustomer"],
    mutationFn: async ({ id, payload }) => {
      const { data } = await api.patch(`/account/customer/${id}/`, payload);
      return data;
    },
  });
}

/** Delete a customer */
export function useDeleteCustomer() {
  return useMutation({
    mutationKey: ["deleteCustomer"],
    mutationFn: async (id) => {
      const { data } = await api.delete(`/account/customer/${id}/delete`);
      return data;
    },
  });
}

export const fetchCustomers = async (params) => {
  return api.get(`/account/customer/?limit=${params.limit}&offset=${params.offset}`);
};

export const useExportCustomers = () => {
  return useMutation({
    mutationKey: ["exportCustomers"],
    mutationFn: (body) => {
      return api.post("/account/customer/export/", body);
    },
  });
};
