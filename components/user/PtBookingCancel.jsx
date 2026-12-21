'use client';

import {useMutation, useQueryClient} from "@tanstack/react-query";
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
    getPtBookingView,
    primaryTextClassName,
} from "@/components/user/BookingDetailParts";
import useGoBack from "@/hooks/useGoBack";
import usePtBookingQuery from "@/hooks/usePtBookingQuery";
import ptBookingsApi from "@/lib/api/ptBookingsApi";
import {formatCancelDeadline, invalidatePtBookingSchedules} from "@/lib/util/utils";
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
    const goBack = useGoBack(`/pt/requests/${ptBookingId}`);
    const {data: ptBooking, isLoading, isError, refetch} = usePtBookingQuery(ptBookingId);

    const cancelMutation = useMutation({
        mutationFn: () => ptBookingsApi.cancel(ptBookingId),
        onSuccess: () => invalidatePtBookingSchedules(queryClient),
        onError: () => refetch(),
    });

    const latestBookingMutation = useMutation({
        mutationFn: () => refetch().then(result => (result.isError ? undefined : result.data)),
    });
    const cancel = async () => {
        const latestBooking = await latestBookingMutation.mutateAsync();
        if (latestBooking === undefined || latestBooking.is_cancelable !== 1) return;
        if (latestBooking.is_cancel_penalized === 1 && ptBooking.is_cancel_penalized !== 1) {
            const isConfirmed = await showConfirm({title: 'PT 예약을 취소할까요?', description: penaltyNotice, confirmLabel: '취소하기', cancelLabel: '닫기', isDestructive: true});
            if (!isConfirmed) return;
        }
        cancelMutation.mutate(undefined, {onSuccess: goBack});
    };

    if (isLoading) return <PtBookingCancelSkeleton/>;

    if (isError && ptBooking === undefined) return <BookingPageHeader title="예약 취소" fallbackHref={`/pt/requests/${ptBookingId}`}/>;

    const isCanceling = latestBookingMutation.isPending || cancelMutation.isPending || cancelMutation.isSuccess;

    return (
        <div className={bookingBottomSpaceClassName}>
            <BookingPageHeader title="예약 취소" fallbackHref={`/pt/requests/${ptBookingId}`}/>

            <main className={bookingContentClassName}>
                <BookingStatusIntro chip={getPtBookingView(ptBooking).chip} title="수업 예약을 취소할까요?" description="취소하기 전에 수업 일정과 취소 안내를 확인하세요."/>

                <BookingSection title="취소할 수업">
                    <PtBookingLessonCard ptBooking={ptBooking}/>
                </BookingSection>

                <BookingSection title="취소 전 확인">
                    <p className={`font-medium text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] ${primaryTextClassName} ${bookingInfoBoxClassName}`}>{getCancelNotice(ptBooking)}</p>
                </BookingSection>
            </main>

            <BookingBottomBar>
                <button type="button" onClick={goBack} className={bookingSecondaryButtonClassName}>예약 유지</button>
                {ptBooking.is_cancelable === 1 ? (
                    <button type="button" onClick={cancel} disabled={isCanceling} className={`${bookingPrimaryButtonClassName} disabled:cursor-default`}>예약 취소</button>
                ) : (
                    <button type="button" disabled className={bookingDisabledButtonClassName}>예약 취소</button>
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
