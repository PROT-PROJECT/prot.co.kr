import {useQuery} from "@tanstack/react-query";
import trainerPtBookingsApi from "@/lib/api/trainer/trainerPtBookingsApi";

const pendingBookingForm = {is_responded: 0, per_page: 1};

export default function useTrainerPendingBookingCountQuery(canLoadCenterData) {
    return useQuery({
        queryKey: ['trainer', 'pt-bookings', pendingBookingForm],
        queryFn: () => trainerPtBookingsApi.index(pendingBookingForm).then(response => response.data.meta.total),
        enabled: canLoadCenterData,
        staleTime: 0,
    });
}
