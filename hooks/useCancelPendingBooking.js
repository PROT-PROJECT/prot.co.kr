import {useMutation, useQueryClient} from "@tanstack/react-query";
import {pointSummaryQueryKey} from "@/hooks/usePointSummaryQuery";
import {ptBookingQueryKey} from "@/hooks/usePtBookingQuery";
import ptBookingsApi from "@/lib/api/ptBookingsApi";
import {DELETED_PT_BOOKING_NOTICE, SKIP_NOT_FOUND_PAGE_REQUEST_CONFIG} from "@/lib/util/constants";
import {invalidatePtBookingSchedules, isNotFoundError} from "@/lib/util/utils";
import {showAlert, showConfirm} from "@/lib/util/dialog";

// 승인 전 대기 신청 취소 (신청내역 대기 카드 취소하기, 예약 상세 [신청 취소]). 확인 모달 뒤 PATCH /api/pt-bookings/{id}/cancel
// 대기 신청은 늦은 취소 불이익이 없어 확인 문구가 하나다. 되돌릴 수 없어 [취소하기] 가 왼쪽 보조 버튼, [닫기] 가 오른쪽 주 버튼이다 (사용자 지시 11-23)
// 취소한 시각이 트레이너 시간표, 예약 시간 칸에 다시 열리고 신청내역, 마이피티가 바뀐다 (invalidatePtBookingSchedules). 예약 상세는 그 신청을 다시 받아 취소된 예약으로 그린다
// 관리자가 그 사이 지운 신청(404)이면 다시시도 화면 대신 지운 신청 알림을 띄우고 취소했을 때와 같은 쿼리를 다시 받는다. 신청내역에서 빠지고 예약 상세는 지운 신청 안내로 바뀐다
// ptBookingId: 취소할 신청 id, refundNotice: 결제한 신청이면 확인 창에 적는 환불 안내. 돌려주는 값: cancel (누를 때 부른다), isCanceling (보내는 중이거나 성공해 다시 받기 전. 다시 누르지 않게 막는다, 두 번째 요청은 서버가 막는다)
export default function useCancelPendingBooking(ptBookingId, refundNotice = null) {
    const queryClient = useQueryClient();

    const invalidateBookingQueries = () => Promise.all([
        invalidatePtBookingSchedules(queryClient),
        queryClient.invalidateQueries({queryKey: ptBookingQueryKey(ptBookingId)}),
        queryClient.invalidateQueries({queryKey: ['user-coupons']}),
        queryClient.invalidateQueries({queryKey: pointSummaryQueryKey}),
    ]);

    const cancelMutation = useMutation({
        // only_pending: 그사이 승인된 예약은 바로 취소하지 않고 서버가 알려 준다
        mutationFn: () => ptBookingsApi.cancel(ptBookingId, {only_pending: true}, SKIP_NOT_FOUND_PAGE_REQUEST_CONFIG),
        onSuccess: invalidateBookingQueries,
        // 다른 실패 문구(이미 승인된 신청 등)는 axiosInstance 가 알림으로 띄운다
        onError: (error) => {
            if (!isNotFoundError(error)) return;

            showAlert({title: DELETED_PT_BOOKING_NOTICE});
            return invalidateBookingQueries();
        },
    });

    const cancel = async () => {
        const isConfirmed = await showConfirm({title: 'PT 예약 신청을 철회할까요?', description: refundNotice ?? undefined, confirmLabel: '철회하기', cancelLabel: '닫기', isDestructive: true});
        if (isConfirmed) cancelMutation.mutate();
    };

    return {cancel, isCanceling: cancelMutation.isPending || cancelMutation.isSuccess};
}
