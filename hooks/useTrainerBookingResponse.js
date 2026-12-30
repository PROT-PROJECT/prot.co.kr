import {useState} from "react";
import {useRouter} from "next/navigation";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import {formatMemberSchedule} from "@/components/trainer/trainerBookingFormat";
import trainerPtBookingsApi from "@/lib/api/trainer/trainerPtBookingsApi";
import {PtBookingStatus} from "@/enums/statuses";
import {DELETED_PT_BOOKING_NOTICE, SKIP_NOT_FOUND_PAGE_REQUEST_CONFIG} from "@/lib/util/constants";
import {isNetworkOrServerError, isNotFoundError, isRejectedWith} from "@/lib/util/utils";
import {showAlert} from "@/lib/util/dialog";

// 수락 거절 문구 중 창을 따로 띄우는 것 (백엔드 Trainer\PtBookingController::accept, reject)
const lessonOverlapMessage = '같은 시간에 다른 수업이 있습니다.';
const alreadyRespondedMessage = '이미 응답한 신청입니다.';

const listPath = '/trainer/schedule/requests';
const respondedPath = `${listPath}#responded`;

// 트레이너 PT 예약 신청 수락, 반려 (07 화면별 API 73). 요청 상세 바텀시트(BookingRequestSheet)와 수업 예약 승인 화면(TrainerBookingApproval)이 같이 쓴다
// accept(booking), confirmReject(booking) 로 부르고 dialogProps 를 TrainerDialog 에 넘긴다. 수락은 PATCH .../accept (수업이 생기고 상품 신청이면 담당 회원이 된다), 반려는 PATCH .../reject
// 창은 Figma 19 수업 요청 처리(거절 확인, 거절 완료, 승인 완료)와 10a(취소된 신청, 처리 결과 확인) 이다
// 성공하면 신청 목록과 한 건, 수업, 가능시간, 담당 회원 쿼리를 무효화한다 (홈 요약과 오늘의 일정, 전체일정, 일정 시간표, 회원 목록)
// 지난 시간, 목록에서 빠진 회원처럼 서버가 거절하면 그 문구가 알림으로 뜨고 신청 목록과 한 건을 다시 받는다
//   그 시간에 이미 다른 수업이 있어 수락이 거절되면 서버 문구 대신 트레이너용 수업 시간 충돌 문구를 띄운다 (사용자 지시 11-23)
//   이미 응답한 신청은 다시 받아 회원이 취소한 것이면 '취소된 신청이에요' 창을 띄운다
//   관리자가 그 사이 지운 신청(404)이면 다시시도 화면 대신 지운 신청 알림을 띄운다. 다시 받은 신청 목록에서 빠지고 수업 예약 승인 화면은 지운 신청 안내로 바뀐다
//   응답이 없거나 서버 오류면 처리됐는지 모르므로 처리 내역을 보게 한다 (네트워크 오류 화면 대신)
// onSettled: 응답을 받은 뒤 부른다 (시트는 닫는다)
export default function useTrainerBookingResponse(onSettled = () => {}) {
    const queryClient = useQueryClient();
    const router = useRouter();
    // 닫는 전환 동안 내용이 남게 닫아도 지우지 않는다
    const [dialog, setDialog] = useState(null);
    const [isDialogOpen, setIsDialogOpen] = useState(false);

    const openDialog = (nextDialog) => {
        setDialog(nextDialog);
        setIsDialogOpen(true);
    };

    const openResult = (booking, isAccepted) => openDialog(isAccepted ? {
        title: '예약을 승인했어요',
        description: `${formatMemberSchedule(booking)}\n확정된 수업이 일정에 추가됐어요.`,
        confirmLabel: '일정 확인',
        onConfirm: () => router.push('/trainer/schedule'),
        cancelLabel: '신청 목록으로',
        onCancel: () => router.replace(listPath),
    } : {
        title: '예약을 거절했어요',
        description: `${booking.center_user.name} 회원에게 거절 알림을 보냈어요.\n처리 내역에서 확인할 수 있어요.`,
        confirmLabel: '거절 내역 보기',
        onConfirm: () => router.replace(respondedPath),
        cancelLabel: '신청 목록으로',
        onCancel: () => router.replace(listPath),
    });

    const openAlreadyResponded = async (bookingId) => {
        const latest = await trainerPtBookingsApi.show(bookingId, SKIP_NOT_FOUND_PAGE_REQUEST_CONFIG).then(response => response.data.data, () => null);
        if (latest?.status !== PtBookingStatus.CANCELED) return showAlert({title: alreadyRespondedMessage});

        openDialog({
            title: '취소된 신청이에요',
            description: '회원이 예약 신청을 취소했어요.\n다른 요청을 확인해 주세요.',
            confirmLabel: '신청 목록으로',
            onConfirm: () => router.replace(listPath),
        });
    };

    const mutation = useMutation({
        mutationFn: ({booking, isAccepted}) => {
            const config = {...SKIP_NOT_FOUND_PAGE_REQUEST_CONFIG, skipErrorPage: true, skipAlertMessages: [lessonOverlapMessage, alreadyRespondedMessage]};

            return isAccepted ? trainerPtBookingsApi.accept(booking.id, {}, config) : trainerPtBookingsApi.reject(booking.id, {}, config);
        },
        onSuccess: (response, {booking, isAccepted}) => {
            onSettled();
            openResult(booking, isAccepted);
            return Promise.all([
                queryClient.invalidateQueries({queryKey: ['trainer', 'pt-bookings']}),
                queryClient.invalidateQueries({queryKey: ['trainer', 'lessons']}),
                queryClient.invalidateQueries({queryKey: ['trainer', 'availabilities']}),
                queryClient.invalidateQueries({queryKey: ['trainer', 'users']}),
            ]);
        },
        onError: (error, {booking}) => {
            onSettled();
            // 지금 다시 받으면 같이 실패해 네트워크 오류 화면이 이 창을 덮어서, [처리 내역 확인] 을 눌렀을 때 다시 받는다
            if (isNetworkOrServerError(error)) return openDialog({
                title: '처리 결과를 확인해 주세요',
                description: `${error.response === undefined ? '네트워크 연결이 끊어졌어요. ' : ''}처리 내역을 확인한 뒤 다시 시도해 주세요.`,
                confirmLabel: '처리 내역 확인',
                onConfirm: () => {
                    queryClient.invalidateQueries({queryKey: ['trainer', 'pt-bookings']});
                    router.replace(respondedPath);
                },
                cancelLabel: '닫기',
            });
            if (isRejectedWith(error, lessonOverlapMessage)) showAlert({title: '이 시간에 다른 수업이 있어요', description: '겹치는 수업을 확인해주세요'});
            if (isRejectedWith(error, alreadyRespondedMessage)) openAlreadyResponded(booking.id);
            if (isNotFoundError(error)) showAlert({title: DELETED_PT_BOOKING_NOTICE});
            return queryClient.invalidateQueries({queryKey: ['trainer', 'pt-bookings']});
        },
    });

    return {
        isPending: mutation.isPending,
        accept: (booking) => mutation.mutate({booking, isAccepted: true}),
        confirmReject: (booking) => openDialog({
            title: '예약을 거절할까요?',
            description: `${formatMemberSchedule(booking)}\n회원에게 거절 알림이 전송돼요.`,
            confirmLabel: '거절하기',
            onConfirm: () => mutation.mutate({booking, isAccepted: false}),
            cancelLabel: '요청 다시 보기',
        }),
        dialogProps: {isOpen: isDialogOpen, onClose: () => setIsDialogOpen(false), dialog},
    };
}
