import { useMutation, useQuery } from "@tanstack/vue-query";
import api, { apiRequest, defaultQueryOptions } from "../api";

/** Fetch orders */
export function useGetOrders(params = {}, enabled = true) {
  return useQuery({
    queryKey: ["getOrders", params], // Ensures query refetches when params change
    queryFn: async ({ queryKey }) => {
      const [, queryParams] = queryKey;
      const { data } = await api.get(`/inventory/orders`, { params: queryParams });
      return data;
    },
    enabled,
    select: (response) => response.data,
    retry: false,
    refetchOnWindowFocus: false,
  });
}

/** Fetch orders summary */
export function useGetOrdersSummary(params = {}, enabled = true) {
  return useQuery({
    queryKey: ["getOrderSummary", params],
    queryFn: async ({ queryKey }) => {
      const [, queryParams] = queryKey;
      const { data } = await api.get(`/inventory/orders/dashboard`, { params: queryParams });
      return data;
    },
    enabled,
    select: (response) => response.data,
    retry: false,
    refetchOnWindowFocus: false,
  });
}

/** Fetch single order by reference */
export function useGetOrderByRef(orderRef) {
  return useQuery({
    queryKey: ["orderByRef", orderRef],
    queryFn: () => apiRequest("get", `/inventory/orders/?search=${orderRef}`),
    ...defaultQueryOptions(!!orderRef),
  });
}

/** Fetch single order by id - PUBLIC */
export function useGetPublicOrderById(orderId) {
  return useQuery({
    queryKey: ["orderById", orderId],
    queryFn: () => apiRequest("get", `/inventory/orders/public/${orderId}/full-details`),
    ...defaultQueryOptions(!!orderId),
  });
}

/** Fetch order items */
export function useGetOrderItems(id, enabled = true) {
  return useQuery({
    queryKey: ["orders", id],
    queryFn: async ({ queryKey }) => {
      const [, orderId] = queryKey;
      const { data } = await api.get(`/inventory/order_items/${orderId}/`);
      return data;
    },
    enabled,
    retry: false,
    refetchOnWindowFocus: false,
  });
}

/** Create an order */
export function useCreateOrder() {
  return useMutation({
    mutationKey: ["createOrder"],
    mutationFn: async (payload) => {
      const { data } = await api.post(`/inventory/orders/`, payload);
      return data;
    },
  });
}

/** Update an order */
export function useUpdateOrder() {
  return useMutation({
    mutationKey: ["updateOrder"],
    mutationFn: async ({ id, payload }) => {
      const { data } = await api.patch(`/inventory/order/update/${id}/`, payload);
      return data;
    },
  });
}

/** Delete an order */
export function useDeleteOrder() {
  return useMutation({
    mutationKey: ["deleteOrder"],
    mutationFn: async (id) => {
      const { data } = await api.delete(`/inventory/order/delete/${id}/`);
      return data;
    },
  });
}

/** Mark order as complete */
export function useMarkAsComplete() {
  return useMutation({
    mutationKey: ["markOrderComplete"],
    mutationFn: async (id) => {
      const { data } = await api.put(`/inventory/orders/${id}/mark-complete/`, {});
      return data;
    },
  });
}

/** Update order partial fulfillment */
export function useUpdatePartialFulfillment() {
  return useMutation({
    mutationKey: ["updatePartialFulfillment"],
    mutationFn: ({ id, items }) =>
      apiRequest("patch", `/inventory/orders/${id}/update-items-fulfillment/`, { items }),
  });
}

/** Retrieve order payment history */
export function useGetOrderPaymentHistory(orderId) {
  return useQuery({
    queryKey: ["getPaymentHistory", orderId],
    queryFn: async ({ queryKey }) => {
      const [, id] = queryKey;
      const { data } = await api.get(`/inventory/orders/${id}/payment-history/`);
      return data;
    },
    enabled: false,
    select: (response) => response.data,
    retry: false,
    refetchOnWindowFocus: false,
  });
}

/** Create order payment history */
export function useCreateOrderPayment() {
  return useMutation({
    mutationKey: ["createPayment"],
    mutationFn: async ({ orderId, payload }) => {
      const { data } = await api.post(`/inventory/orders/${orderId}/create-payment/`, payload);
      return data;
    },
  });
}

/** Update order payment */
export function useUpdateOrderPayment() {
  return useMutation({
    mutationKey: ["updatePayment"],
    mutationFn: async ({ orderId, payload }) => {
      const { data } = await api.put(`/inventory/orders/${orderId}/update-payment/`, payload);
      return data;
    },
  });
}

/** Retrieve order issues */
export function useGetOrderIssues(orderId) {
  return useQuery({
    queryKey: ["getIssues", orderId],
    queryFn: async ({ queryKey }) => {
      const [, id] = queryKey;
      const { data } = await api.get(`/inventory/order-issues/?order_id=${id}`);
      return data;
    },
    select: (response) => response.data,
    enabled: false,
    retry: false,
    refetchOnWindowFocus: false,
  });
}

/** Retrieve a single issue */
export function useGetSingleIssue(issueId) {
  return useQuery({
    queryKey: ["getSingleIssue", issueId],
    queryFn: async ({ queryKey }) => {
      const [, id] = queryKey;
      const { data } = await api.get(`/inventory/order-issues/${id}/`);
      return data;
    },
    enabled: false,
    retry: false,
    refetchOnWindowFocus: false,
  });
}

/** Raise order issue */
export function useRaiseOrderIssue() {
  return useMutation({
    mutationKey: ["raiseIssue"],
    mutationFn: async (payload) => {
      const { data } = await api.post(`/inventory/order-issues/`, payload);
      return data;
    },
  });
}

/** Update order issue */
export function useUpdateOrderIssue() {
  return useMutation({
    mutationKey: ["updateIssue"],
    mutationFn: async ({ issueId, payload }) => {
      const { data } = await api.post(`/inventory/order-issues/${issueId}/comment/`, payload);
      return data;
    },
  });
}

/** Delete order issue */
export function useDeleteOrderIssue() {
  return useMutation({
    mutationKey: ["deleteIssue"],
    mutationFn: async (orderId) => {
      const { data } = await api.delete(`/inventory/order-issues/${orderId}/`);
      return data;
    },
  });
}

/** send order invoice to customer */
export function useSendOrderInvoice() {
  return useMutation({
    mutationKey: ["sendOrderInvoice"],
    mutationFn: async (orderId) => {
      const { data } = await api.post(`/inventory/orders/${orderId}/send-invoice/`);
      return data;
    },
  });
}

/** send order receipt to customer */
export function useSendOrderReceipt() {
  return useMutation({
    mutationKey: ["sendOrderReceipt"],
    mutationFn: async (orderId) => {
      const { data } = await api.post(`/inventory/orders/${orderId}/send-receipt/`);
      return data;
    },
  });
}

/** Return items in an order */
export function useReturnOrderItems() {
  return useMutation({
    mutationKey: ["returnOrderItems"],
    mutationFn: async ({ orderId, items }) => {
      const { data } = await api.post(`/inventory/orders/${orderId}/return-items/`, { items });
      return data;
    },
  });
}

/** Retrieve order history */
export function useGetOrderHistory(orderId) {
  return useQuery({
    queryKey: ["getPaymentHistory", orderId],
    queryFn: async ({ queryKey }) => {
      const [, id] = queryKey;
      const { data } = await api.get(`/inventory/orders/${id}/history/`);
      return data;
    },
    enabled: !!orderId,
    select: (response) => response.data,
    retry: false,
    refetchOnWindowFocus: false,
  });
}

/** Get shipping rates based on delivery_address, sku_data */
export function useGetShippingRates() {
  return useMutation({
    mutationKey: ["getShippingRates"],
    mutationFn: (payload) => apiRequest("post", `/shipping/rates/`, payload),
  });
}

/** creates a shipping order on ship-bubble */
export function useCreateShippingOrder() {
  return useMutation({
    mutationKey: ["createShippingOrder"],
    mutationFn: (payload) => apiRequest("post", `/shipping/orders/`, payload),
  });
}

/** get shipment orders on ship-bubble */
export function useGetShipmentOrders(params = {}, enabled = true) {
  return useQuery({
    queryKey: ["getShipmentOrders", params],
    queryFn: () => apiRequest("get", `/shipping/orders/?shipping_status=pending`, { params }),
    ...defaultQueryOptions(enabled),
  });
}
