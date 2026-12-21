import {useQuery} from "@tanstack/react-query";
import ownerCentersApi from "@/lib/api/owner/ownerCentersApi";

export const ownerCenterQueryKey = ['owner', 'center'];

export default function useOwnerCenterQuery() {
    return useQuery({
        queryKey: ownerCenterQueryKey,
        queryFn: () => ownerCentersApi.show().then(response => response.data.data),
    });
}
