import {useQuery} from "@tanstack/react-query";
import trainersApi from "@/lib/api/trainersApi";

export default function useBookingOptionsQuery(trainerId, config = {}) {
    return useQuery({
        queryKey: ['pt-booking-options', Number(trainerId)],
        queryFn: () => trainersApi.bookingOptions(trainerId, {}, config).then(response => response.data.data),
        staleTime: 0,
    });
}
