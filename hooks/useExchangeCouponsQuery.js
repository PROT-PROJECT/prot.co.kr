import {useQuery} from "@tanstack/react-query";
import couponsApi from "@/lib/api/couponsApi";

export const exchangeCouponsQueryKey = ['coupons'];

export default function useExchangeCouponsQuery() {
    return useQuery({
        queryKey: exchangeCouponsQueryKey,
        queryFn: () => couponsApi.index().then(response => response.data.data),
        staleTime: 0,
    });
}
