import { useQuery, useMutation } from "@tanstack/vue-query";
import api, { apiRequest, defaultQueryOptions } from "../api";

/** Fetch inventory products */
export function useGetProducts(params = {}) {
  return useQuery({
    queryKey: ["inventory", params],
    queryFn: () => apiRequest("get", `/inventory/products/`, { params: params.value }),
    ...defaultQueryOptions(),
  });
}

/** Fetch a single product */
export function useGetProductById(id) {
  return useQuery({
    queryKey: ["productById", id],
    queryFn: async ({ queryKey }) => {
      const [, prodID] = queryKey;
      const { data } = await api.get(`/inventory/products/${prodID}/`);
      return data;
    },
    select: (response) => response.data,
    enabled: !!id,
    retry: false,
    refetchOnWindowFocus: false,
  });
}

/** Bulk upload products */
export function useBulkUploadProducts() {
  return useMutation({
    mutationKey: ["bulkUploadProducts"],
    mutationFn: async (formData) => {
      const { data } = await api.post("/inventory/product/create/bulk/", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return data;
    },
  });
}

/** Create product */
export function useCreateProduct() {
  return useMutation({
    mutationKey: ["createProduct"],
    mutationFn: async (payload) => {
      const { data } = await api.post("/inventory/products/", payload);
      return data;
    },
  });
}

/** Update product */
export function useUpdateProduct() {
  return useMutation({
    mutationKey: ["updateProduct"],
    mutationFn: async ({ id, payload }) => {
      const { data } = await api.put(`/inventory/products/${id}/`, payload, {
        headers: { "Content-Type": "application/json" },
      });
      return data;
    },
  });
}

/** Delete product */
export function useDeleteProduct() {
  return useMutation({
    mutationKey: ["deleteProduct"],
    mutationFn: (id) => apiRequest("delete", `/inventory/products/${id}/`),
  });
}

/** Upload product images */
export function useUploadProductImages() {
  return useMutation({
    mutationKey: ["uploadProductImages"],
    mutationFn: async (formData) => {
      const { data } = await api.post("/inventory/product/image_create/", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return data;
    },
  });
}

/** Update product image */
export function useUpdateProductImage() {
  return useMutation({
    mutationKey: ["updateProductImage"],
    mutationFn: (payload) => apiRequest("put", "/inventory/product/image_product_update/", payload),
  });
}

/** Fetch inventory summary */
export function useGetProductSummary(params = {}) {
  return useQuery({
    queryKey: ["getProductSummary", params],
    queryFn: () => apiRequest("get", `/inventory/products/dashboard/`, { params: params.value }),
    ...defaultQueryOptions(),
  });
}

/** Fetch single inventory's summary */
export function useGetSingleProductSummary(id) {
  return useQuery({
    queryKey: ["singleProdSummary", id],
    queryFn: () => apiRequest("get", `/inventory/products/${id}/summary/`),
    ...defaultQueryOptions(),
  });
}

/** Fetch top selling inventories */
export function useGetTopSellingProducts() {
  return useQuery({
    queryKey: ["topSelling"],
    queryFn: () => apiRequest("get", `inventory/products/top-selling/`),
    ...defaultQueryOptions(),
  });
}
