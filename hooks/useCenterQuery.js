import {useQuery} from "@tanstack/react-query";
import centersApi from "@/lib/api/centersApi";

export default function useCenterQuery(centerId, {enabled = true} = {}) {
    return useQuery({
        queryKey: ['centers', Number(centerId)],
        queryFn: () => centersApi.show(centerId).then(response => response.data.data),
        enabled,
    });
}
