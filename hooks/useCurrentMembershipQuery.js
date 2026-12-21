import {useQuery} from "@tanstack/react-query";
import membershipsApi from "@/lib/api/membershipsApi";

export default function useCurrentMembershipQuery(config = {}) {
    return useQuery({
        queryKey: ['memberships', 'current'],
        queryFn: () => membershipsApi.current({}, config).then(response => response.data.data),
    });
}
