import { useQuery, useMutation } from "@tanstack/vue-query";
import api from "./api";

/** Fetch expenses */
export function useGetExpenses(params = {}, enabled = true) {
  return useQuery({
    queryKey: ["expenses", params],
    queryFn: async ({ queryKey }) => {
      const [, queryParams] = queryKey;
      const { data } = await api.get("/expenses/", { params: queryParams });
      return data;
    },
    select: (response) => response.data,
    enabled,
    retry: false,
    refetchOnWindowFocus: false,
  });
}

/** Fetch expense summary */
export function useGetExpenseSummary(params) {
  return useQuery({
    queryKey: ["expenseSummary", params],
    queryFn: async ({ queryKey }) => {
      const [, queryParams] = queryKey;
      const { data } = await api.get("/expenses/period-summary/", { params: queryParams });
      return data;
    },
    select: (response) => response.data,
    retry: false,
    refetchOnWindowFocus: false,
  });
}

/** Fetch a single expense */
export function useGetSingleExpense(id) {
  return useQuery({
    queryKey: ["expense", id],
    queryFn: async () => {
      const { data } = await api.get(`/expenses/${id}`);
      return data;
    },
    select: (response) => response.data,
    enabled: !!id, // Prevents fetching when id is undefined
    retry: false,
    refetchOnWindowFocus: false,
  });
}

/** Create an expense */
export function useCreateExpense() {
  return useMutation({
    mutationKey: ["createExpense"],
    mutationFn: async (formData) => {
      const { data } = await api.post("/expenses/", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return data;
    },
  });
}

/** Update an expense */
export function useUpdateExpense() {
  return useMutation({
    mutationKey: ["updateExpense"],
    mutationFn: async ({ id, payload }) => {
      const { data } = await api.put(`/expenses/${id}/`, payload, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return data;
    },
  });
}

/** Delete an expense */
export function useDeleteExpense() {
  return useMutation({
    mutationKey: ["deleteExpense"],
    mutationFn: async (id) => {
      const { data } = await api.delete(`/expenses/${id}/`);
      return data;
    },
  });
}

/** Fetch expense categories */
export function useGetExpenseCategories(enabled = true) {
  return useQuery({
    queryKey: ["expenseCategories"],
    queryFn: async () => {
      const { data } = await api.get("/expenses/categories/");
      return data;
    },
    select: (response) => response.data,
    enabled,
    retry: false,
    refetchOnWindowFocus: false,
  });
}

/** Fetch expense subcategories */
export function useGetExpenseSubCategories(enabled = true) {
  return useQuery({
    queryKey: ["expenseSubcategories"],
    queryFn: async () => {
      const { data } = await api.get("/expenses/subcategories/");
      return data;
    },
    select: (response) => response.data,
    enabled,
    retry: false,
    refetchOnWindowFocus: false,
  });
}

/** Fetch expense recipients */
export function useGetExpenseRecipients(enabled = true) {
  return useQuery({
    queryKey: ["expenseRecipients"],
    queryFn: async () => {
      const { data } = await api.get("/expenses/recipients/");
      return data;
    },
    select: (response) => response.data,
    enabled,
    retry: false,
    refetchOnWindowFocus: false,
  });
}

/** Create an expense recipient */
export function useCreateRecipient() {
  return useMutation({
    mutationKey: ["createRecipient"],
    mutationFn: async (payload) => {
      const { data } = await api.post("/expenses/recipients/", payload);
      return data;
    },
  });
}
