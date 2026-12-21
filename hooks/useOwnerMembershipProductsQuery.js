import {useQuery} from "@tanstack/react-query";
import ownerMembershipProductsApi from "@/lib/api/owner/ownerMembershipProductsApi";

export const ownerMembershipProductsQueryKey = ['owner', 'membership-products'];

export default function useOwnerMembershipProductsQuery(options = {}) {
    return useQuery({
        queryKey: ownerMembershipProductsQueryKey,
        queryFn: () => ownerMembershipProductsApi.index().then(response => response.data.data),
        ...options,
    });
}
