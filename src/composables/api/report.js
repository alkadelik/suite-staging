import { useQuery } from "@tanstack/vue-query";
import api from "./api";

export function useGetEndOfDayReport(payload, enabled = true) {
  return useQuery({
    queryKey: ["orders", payload],
    queryFn: async ({ queryKey }) => {
      const [, payload] = queryKey;
      const { data } = await api.get(
        `inventory/reports/eod/?dd=${payload.dd}&mm=${payload.mm}&yy=${payload.yy}`,
      );
      return data;
    },
    enabled,
    retry: false,
    refetchOnWindowFocus: false,
  });
}

export function useGetMonthlyReport(payload, enabled = true) {
  return useQuery({
    queryKey: ["orders", payload],
    queryFn: async ({ queryKey }) => {
      const [, payload] = queryKey;
      const { data } = await api.get(
        `inventory/reports/monthly/sales/?mm=${payload.mm}&yy=${payload.yy}`,
      );
      return data;
    },
    enabled,
    retry: false,
    refetchOnWindowFocus: false,
  });
}
