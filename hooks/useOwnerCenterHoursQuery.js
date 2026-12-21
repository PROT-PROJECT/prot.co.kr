import {useQuery} from "@tanstack/react-query";
import ownerCenterHoursApi from "@/lib/api/owner/ownerCenterHoursApi";

export const getOwnerCenterHoursQueryKey = (type) => ['owner', 'center-hours', type];

export default function useOwnerCenterHoursQuery(type, options = {}) {
    return useQuery({
        queryKey: getOwnerCenterHoursQueryKey(type),
        queryFn: () => ownerCenterHoursApi.index({type}).then(response => response.data.data),
        ...options,
    });
}
