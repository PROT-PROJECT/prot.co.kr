import {useQuery} from "@tanstack/react-query";
import ptBookingsApi from "@/lib/api/ptBookingsApi";

export const ptBookingQueryKey = (id) => ['pt-booking', Number(id)];

export default function usePtBookingQuery(id, getConfig = () => ({})) {
    return useQuery({
        queryKey: ptBookingQueryKey(id),
        queryFn: () => ptBookingsApi.show(id, getConfig()).then(response => response.data.data),
        staleTime: 0,
    });
}
