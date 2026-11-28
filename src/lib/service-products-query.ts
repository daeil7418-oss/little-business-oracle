import { queryOptions } from "@tanstack/react-query";
import { listProducts } from "@/lib/diagnosis.functions";

export const serviceProductsQuery = queryOptions({
  queryKey: ["service-products"],
  queryFn: () => listProducts(),
  staleTime: 60_000,
  retry: false,
});