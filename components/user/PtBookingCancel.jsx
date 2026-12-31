'use client';

import {onlineManager, useMutation, useQueryClient} from "@tanstack/react-query";
import Skeleton from "@/components/app/Skeleton";
import {BookingLessonCardSkeleton, PtBookingLessonCard} from "@/components/user/BookingLessonCard";
import {
    BookingBottomBar,
    BookingPageHeader,
    BookingSection,
    BookingStatusIntro,
    BookingStatusIntroSkeleton,
    bookingBottomSpaceClassName,
    bookingContentClassName,
    bookingDisabledButtonClassName,
    bookingInfoBoxClassName,
    bookingPrimaryButtonClassName,
    bookingSecondaryButtonClassName,
    getChangeRequestNotice,
    getPtBookingView,
    getRefundNotice,
    isChangeRequestPending,
    primaryTextClassName,
} from "@/components/user/BookingDetailParts";
import useGoBack from "@/hooks/useGoBack";
import usePtBookingQuery from "@/hooks/usePtBookingQuery";
import ptBookingsApi from "@/lib/api/ptBookingsApi";
import {PtBookingStatus} from "@/enums/statuses";
import {formatCancelDeadline, invalidatePtBookingSchedules, formatMonthDayTime} from "@/lib/util/utils";
import {useRouter} from "next/navigation";
import {showConfirm} from "@/lib/util/dialog";

const penaltyNotice = '수업 시작 24시간 이내라 취소하면 이 수업은 이용한 것으로 처리돼요.';

const getCancelNotice = (ptBooking) => {
    const hasCancelDeadline = ptBooking.cancel_deadline_at !== null;
    const deadlineLabel = hasCancelDeadline ? formatCancelDeadline(ptBooking.cancel_deadline_at, ptBooking.cancel_policy) : '';

    if (ptBooking.is_cancelable !== 1) {
        return ptBooking.is_cancel_deadline_passed === 1 ? `${deadlineLabel} 취소할 수 있는 예약이라 지금은 취소할 수 없어요.` : '이 예약은 지금 취소할 수 없어요.';
    }
    if (hasCancelDeadline) return `${deadlineLabel} 취소할 수 있어요. 지금 취소하면 이용 횟수가 차감되지 않아요.`;
    if (ptBooking.is_cancel_penalized === 1) return penaltyNotice;

    return '수업 시작 24시간 이내에 취소하면 불이익이 발생할 수 있어요.';
};

export default function PtBookingCancel({ptBookingId}) {
    const queryClient = useQueryClient();
    const router = useRouter();
    const goBack = useGoBack(`/pt/requests/${ptBookingId}`);
    const {data: ptBooking, isLoading, isError, refetch} = usePtBookingQuery(ptBookingId);

    // 확정된 예약은 대표 승인이 있어야 취소된다 (approval_required). 이 값을 내려주지 않는 서버에서는 바로 취소한다
    const needsApproval = ptBooking?.approval_required === 1;

    const cancelMutation = useMutation({
        mutationFn: () => (needsApproval
            ? ptBookingsApi.requestChange(ptBookingId, {type: 'CANCEL'}, {skipErrorPage: true})
            : ptBookingsApi.cancel(ptBookingId, ptBooking.status === PtBookingStatus.PENDING ? {only_pending: true} : {}, {skipErrorPage: true})),
        networkMode: 'always',
        onSuccess: () => invalidatePtBookingSchedules(queryClient),
    });
    // 화면을 나간 뒤에는 창을 띄우지 않게 mutate 에 넘긴다
    const showCancelFailure = async (error) => {
        // 연결이 끊긴 때 다시 받으면 오류 화면으로 넘어가 창이 닫힌다. 다시 누를 때 cancel() 이 새로 받는다
        if (error.response && error.response.status < 500) {
            refetch();
            return;
        }
        // Figma '예약 취소 / 신청 처리 중' (1836:26494)
        const isConfirmed = await showConfirm({
            title: '취소 결과를 확인해 주세요',
            description: '취소 요청에 대한 응답이 늦어지고 있어요.\n예약 상태를 확인한 후 다시 시도해 주세요.',
            confirmLabel: '예약 확인',
            cancelLabel: '닫기',
        });
        if (!isConfirmed) return;
        invalidatePtBookingSchedules(queryClient);
        goBack();
    };

    const latestBookingMutation = useMutation({
        mutationFn: () => refetch().then(result => (result.isError ? undefined : result.data)),
    });
    const cancel = async () => {
        // 끊긴 때는 다시 받기가 멈추므로 건너뛰고 취소 요청의 실패 창으로 알린다
        const latestBooking = onlineManager.isOnline() ? await latestBookingMutation.mutateAsync() : ptBooking;
        if (latestBooking === undefined || latestBooking.is_cancelable !== 1 || isChangeRequestPending(latestBooking)) return;
        if (latestBooking.is_cancel_penalized === 1 && ptBooking.is_cancel_penalized !== 1) {
            const isConfirmed = await showConfirm({title: 'PT 예약을 취소할까요?', description: penaltyNotice, confirmLabel: '취소하기', cancelLabel: '닫기', isDestructive: true});
            if (!isConfirmed) return;
        }
        cancelMutation.mutate(undefined, {
            onError: showCancelFailure,
            onSuccess: async () => {
                // Figma '예약 취소 / 완료' (1836:26505). 화면을 옮기면 확인 창이 닫혀서 답을 받은 뒤 옮긴다
                const isHistory = await showConfirm({
                    title: needsApproval ? '예약 취소를 요청했어요' : '수업 예약을 취소했어요',
                    description: `${formatMonthDayTime(latestBooking.scheduled_started_at)}\n${latestBooking.trainer.name} 트레이너와의 수업${needsApproval ? '은 센터에서 승인하면 취소돼요.' : '이 취소됐어요.'}`,
                    confirmLabel: needsApproval ? '신청 내역' : '취소 내역',
                    cancelLabel: '닫기',
                });
                if (isHistory) router.replace('/pt/requests');
                // 푸시로 다른 화면에 간 때는 그 화면에 둔다
                else if (window.location.pathname.endsWith('/cancel')) goBack();
            },
        });
    };

    if (isLoading) return <PtBookingCancelSkeleton/>;

    if (isError && ptBooking === undefined) return <BookingPageHeader title="예약 취소" fallbackHref={`/pt/requests/${ptBookingId}`}/>;

    const isCanceling = latestBookingMutation.isPending || cancelMutation.isPending || cancelMutation.isSuccess;
    const isRequestPending = isChangeRequestPending(ptBooking);
    const canCancel = ptBooking.is_cancelable === 1 && !isRequestPending;
    const approvalNotice = needsApproval && canCancel && '센터에서 승인해야 취소돼요. 이용 횟수 차감 여부는 요청한 시각으로 정해져요.';

    return (
        <div className={bookingBottomSpaceClassName}>
            <BookingPageHeader title="예약 취소" fallbackHref={`/pt/requests/${ptBookingId}`}/>

            <main className={bookingContentClassName}>
                <BookingStatusIntro chip={getPtBookingView(ptBooking).chip} title={needsApproval ? '수업 취소를 요청할까요?' : '수업 예약을 취소할까요?'} description="취소하기 전에 수업 일정과 취소 안내를 확인하세요."/>

                <BookingSection title="취소할 수업">
                    <PtBookingLessonCard ptBooking={ptBooking}/>
                </BookingSection>

                <BookingSection title="취소 전 확인">
                    <p className={`font-medium whitespace-pre-line text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] ${primaryTextClassName} ${bookingInfoBoxClassName}`}>{[getCancelNotice(ptBooking), approvalNotice, getChangeRequestNotice(ptBooking), canCancel && getRefundNotice(ptBooking)].filter(Boolean).join('\n')}</p>
                </BookingSection>
            </main>

            <BookingBottomBar>
                <button type="button" onClick={goBack} className={bookingSecondaryButtonClassName}>예약 유지</button>
                {canCancel ? (
                    <button type="button" onClick={cancel} disabled={isCanceling} className={`${bookingPrimaryButtonClassName} disabled:cursor-default`}>{needsApproval ? '취소 요청' : '예약 취소'}</button>
                ) : (
                    <button type="button" disabled className={bookingDisabledButtonClassName}>{needsApproval ? '취소 요청' : '예약 취소'}</button>
                )}
            </BookingBottomBar>
        </div>
    );
}

function PtBookingCancelSkeleton() {
    return (
        <div aria-busy="true" className={bookingBottomSpaceClassName}>
            <BookingPageHeader title="예약 취소" fallbackHref="/pt/requests"/>
            <div className={bookingContentClassName}>
                <BookingStatusIntroSkeleton/>
                <BookingSection title="취소할 수업">
                    <BookingLessonCardSkeleton/>
                </BookingSection>
                <BookingSection title="취소 전 확인">
                    <div className={bookingInfoBoxClassName}>
                        <Skeleton className="my-[3px] h-[14px] w-[260px] max-w-full rounded-[4px]"/>
                    </div>
                </BookingSection>
            </div>
        </div>
    );
}
