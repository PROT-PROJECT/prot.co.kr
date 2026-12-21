import {useQuery} from "@tanstack/react-query";
import ownerPtProductsApi from "@/lib/api/owner/ownerPtProductsApi";

export const ownerPtProductsQueryKey = ['owner', 'pt-products'];

export default function useOwnerPtProductsQuery(options = {}) {
    return useQuery({
        queryKey: ownerPtProductsQueryKey,
        queryFn: () => ownerPtProductsApi.index().then(response => response.data.data),
        ...options,
    });
}
