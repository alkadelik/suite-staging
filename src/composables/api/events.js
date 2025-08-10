import { useMutation, useQuery } from "@tanstack/vue-query";
import { apiRequest, defaultQueryOptions } from "./api";

/** Fetch popup events */
export function useGetPopupEvents(params) {
  return useQuery({
    queryKey: ["popupEvents", params],
    queryFn: () => apiRequest("get", `/inventory/events/`, { params: params.value }),
    ...defaultQueryOptions(),
  });
}

/** Fetch single popup event by reference */
export function useGetPopupEventByRef(evtRef) {
  return useQuery({
    queryKey: ["popupEvtRef", evtRef],
    queryFn: () => apiRequest("get", `/inventory/event/${evtRef}/`),
    ...defaultQueryOptions(!!evtRef),
  });
}

/** Fetch single popup event by id */
export function useGetPopupEventById(evtId) {
  return useQuery({
    queryKey: ["popupEvt", evtId],
    queryFn: () => apiRequest("get", `/inventory/events/${evtId}/`),
    ...defaultQueryOptions(!!evtId),
  });
}

/** Fetch single popup event qr code */
export function useGetPopupEventQrCode(evtId) {
  return useQuery({
    queryKey: ["popupEvtQrCode", evtId],
    queryFn: () => apiRequest("get", `/inventory/events/${evtId}/qr-code/`),
    ...defaultQueryOptions(!!evtId),
  });
}

/** Fetch single popup event products */
export function useGetPopupEventProducts(evtId) {
  return useQuery({
    queryKey: ["popupEvtProducts", evtId],
    queryFn: () => apiRequest("get", `/inventory/events/${evtId}/products/`),
    ...defaultQueryOptions(!!evtId),
  });
}

/** Fetch single popup event sales */
export function useGetPopupEventSales(evtId) {
  return useQuery({
    queryKey: ["popupEvtSales", evtId],
    queryFn: () => apiRequest("get", `/inventory/events/${evtId}/orders/`),
    ...defaultQueryOptions(!!evtId),
  });
}

/** Create a popup event */
export function useCreatePopupEvent() {
  return useMutation({
    mutationKey: ["inviteStaff"],
    mutationFn: (payload) => apiRequest("post", "/inventory/events/", payload),
  });
}

/** Adds product to a popup event */
export function useAddPopupEventProducts() {
  return useMutation({
    mutationKey: ["inviteStaff"],
    mutationFn: ({ eventId, payload }) =>
      apiRequest("post", `/inventory/events/${eventId}/add_products/`, payload),
  });
}

/** Fetch single popup event summary */
export function useGetPopupEventSummary(evtId) {
  return useQuery({
    queryKey: ["popupEvtSummary", evtId],
    queryFn: () => apiRequest("get", `/inventory/events/${evtId}/dashboard/`),
    ...defaultQueryOptions(!!evtId),
  });
}

/** delete popup event */
export function useDeletePopupEvent() {
  return useMutation({
    mutationKey: ["deletePopupEvent"],
    mutationFn: (eventId) => apiRequest("delete", `/inventory/events/${eventId}/`),
  });
}
