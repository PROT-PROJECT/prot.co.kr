import {useMutation, useQueryClient} from "@tanstack/react-query";
import {pointSummaryQueryKey} from "@/hooks/usePointSummaryQuery";
import {ptBookingQueryKey} from "@/hooks/usePtBookingQuery";
import ptBookingsApi from "@/lib/api/ptBookingsApi";
import {DELETED_PT_BOOKING_NOTICE, SKIP_NOT_FOUND_PAGE_REQUEST_CONFIG} from "@/lib/util/constants";
import {invalidatePtBookingSchedules, isNotFoundError} from "@/lib/util/utils";
import {showAlert, showConfirm} from "@/lib/util/dialog";

export default function useCancelPendingBooking(ptBookingId) {
    const queryClient = useQueryClient();

    const invalidateBookingQueries = () => Promise.all([
        invalidatePtBookingSchedules(queryClient),
        queryClient.invalidateQueries({queryKey: ptBookingQueryKey(ptBookingId)}),
        queryClient.invalidateQueries({queryKey: ['user-coupons']}),
        queryClient.invalidateQueries({queryKey: pointSummaryQueryKey}),
    ]);

    const cancelMutation = useMutation({
        mutationFn: () => ptBookingsApi.cancel(ptBookingId, {}, SKIP_NOT_FOUND_PAGE_REQUEST_CONFIG),
        onSuccess: invalidateBookingQueries,
        onError: (error) => {
            if (!isNotFoundError(error)) return;

            showAlert({title: DELETED_PT_BOOKING_NOTICE});
            return invalidateBookingQueries();
        },
    });

    const cancel = async () => {
        const isConfirmed = await showConfirm({title: 'PT 예약 신청을 취소할까요?', confirmLabel: '취소하기', cancelLabel: '닫기', isDestructive: true});
        if (isConfirmed) cancelMutation.mutate();
    };

    return {cancel, isCanceling: cancelMutation.isPending || cancelMutation.isSuccess};
}
