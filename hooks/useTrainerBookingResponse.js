import {useMutation, useQueryClient} from "@tanstack/react-query";
import trainerPtBookingsApi from "@/lib/api/trainer/trainerPtBookingsApi";
import {DELETED_PT_BOOKING_NOTICE, SKIP_NOT_FOUND_PAGE_REQUEST_CONFIG} from "@/lib/util/constants";
import {isNotFoundError, isRejectedWith} from "@/lib/util/utils";
import {showAlert} from "@/lib/util/dialog";

// 수락 거절 문구 중 그 시간에 이미 다른 수업이 있을 때 (백엔드 Trainer\PtBookingController::accept)
const lessonOverlapMessage = '같은 시간에 다른 수업이 있습니다.';

// 트레이너 PT 예약 신청 수락, 반려 (07 화면별 API 73). 요청 상세 바텀시트(BookingRequestSheet)와 수업 예약 승인 화면(TrainerBookingApproval)이 같이 쓴다
// mutate({isAccepted}) 로 부른다. 수락은 PATCH /api/trainer/pt-bookings/{id}/accept (수업이 생기고 상품 신청이면 담당 회원이 된다), 반려는 PATCH .../reject
// 성공하면 신청 목록과 한 건, 수업, 가능시간, 담당 회원 쿼리를 무효화한다 (홈 요약과 오늘의 일정, 전체일정, 일정 시간표, 회원 목록)
// 지난 시간, 회원이 그 사이 취소해 이미 응답한 것이 된 신청, 목록에서 빠진 회원처럼 서버가 거절하면 그 문구가 알림으로 뜨고 신청 목록과 한 건을 다시 받는다
//   그 시간에 이미 다른 수업이 있어 수락이 거절되면 서버 문구 대신 트레이너용 수업 시간 충돌 문구를 띄운다 (사용자 지시 11-23)
//   예약 시간 충돌 시안(31:21158)은 회원이 시간을 고를 때의 문구라, 같은 모양(공용 알림)에 트레이너용 문구를 넣었다 (문구는 Figma 에 없다)
//   관리자가 그 사이 지운 신청(404)이면 다시시도 화면 대신 지운 신청 알림을 띄운다. 다시 받은 신청 목록에서 빠지고 수업 예약 승인 화면은 지운 신청 안내로 바뀐다
// bookingId: 응답할 신청 id, onSettled: 응답을 받은 뒤 부른다 (시트는 닫는다)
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
