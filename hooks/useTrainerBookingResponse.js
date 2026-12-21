import {useMutation, useQueryClient} from "@tanstack/react-query";
import trainerPtBookingsApi from "@/lib/api/trainer/trainerPtBookingsApi";
import {DELETED_PT_BOOKING_NOTICE, SKIP_NOT_FOUND_PAGE_REQUEST_CONFIG} from "@/lib/util/constants";
import {isNotFoundError, isRejectedWith} from "@/lib/util/utils";
import {showAlert} from "@/lib/util/dialog";

const lessonOverlapMessage = '같은 시간에 다른 수업이 있습니다.';

export default function useTrainerBookingResponse(bookingId, onSettled = () => {}) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({isAccepted}) => (isAccepted
            ? trainerPtBookingsApi.accept(bookingId, {}, {...SKIP_NOT_FOUND_PAGE_REQUEST_CONFIG, skipAlertMessages: [lessonOverlapMessage]})
            : trainerPtBookingsApi.reject(bookingId, {}, SKIP_NOT_FOUND_PAGE_REQUEST_CONFIG)),
        onSuccess: () => {
            onSettled();
            return Promise.all([
                queryClient.invalidateQueries({queryKey: ['trainer', 'pt-bookings']}),
                queryClient.invalidateQueries({queryKey: ['trainer', 'lessons']}),
                queryClient.invalidateQueries({queryKey: ['trainer', 'availabilities']}),
                queryClient.invalidateQueries({queryKey: ['trainer', 'users']}),
            ]);
        },
        onError: (error) => {
            onSettled();
            if (isRejectedWith(error, lessonOverlapMessage)) showAlert({title: '이 시간에 다른 수업이 있어요', description: '겹치는 수업을 확인해주세요'});
            if (isNotFoundError(error)) showAlert({title: DELETED_PT_BOOKING_NOTICE});
            return queryClient.invalidateQueries({queryKey: ['trainer', 'pt-bookings']});
        },
    });
}
