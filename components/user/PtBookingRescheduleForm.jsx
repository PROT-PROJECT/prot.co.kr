'use client';

import {useRef, useState} from "react";
import {useRouter} from "next/navigation";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import EmptyNotice from "@/components/app/EmptyNotice";
import {BookingTimeConflictModal} from "@/components/app/ExceptionModals";
import Skeleton from "@/components/app/Skeleton";
import {
    BookingBottomBar,
    BookingPageHeader,
    BookingStatusIntro,
    DeletedBookingNotice,
    bookingBottomSpaceClassName,
    bookingContentClassName,
    bookingDisabledButtonClassName,
    bookingInfoBoxClassName,
    bookingPrimaryButtonClassName,
    getChangeRequestNotice,
    isChangeRequestPending,
    primaryTextClassName,
    secondaryTextClassName,
} from "@/components/user/BookingDetailParts";
import ScheduleDateSelect, {ScheduleDateSelectSkeleton} from "@/components/user/ScheduleDateSelect";
import ScheduleTimeSelect from "@/components/user/ScheduleTimeSelect";
import useGoBack from "@/hooks/useGoBack";
import usePtBookingQuery from "@/hooks/usePtBookingQuery";
import ptBookingsApi from "@/lib/api/ptBookingsApi";
import {PtBookingStatus} from "@/enums/statuses";
import {DELETED_PT_BOOKING_NOTICE, PT_BOOKING_NOT_FREE_TIME_MESSAGE, SKIP_NOT_FOUND_PAGE_REQUEST_CONFIG} from "@/lib/util/constants";
import {showAlert, showConfirm} from "@/lib/util/dialog";
import {formatBookingTimeRange, formatCancelDeadline, formatMinutesOfDay, formatMonthDayFullWeekdayMeridiem, formatMonthDayTime, formatMonthDayWeekday, getMinutesOfDay, getScheduleSelection, invalidatePtBookingSchedules, isNotFoundError, isRejectedWith} from "@/lib/util/utils";

const getRescheduleConfirmDescription = (ptBooking, cancelPolicy, slotCancelDeadline) => {
    const onceNotice = '예약 변경은 한 번만 할 수 있어요.';

    if (cancelPolicy === null) return onceNotice;

    // 승인이 필요한 확정 예약은 대기 신청처럼 '승인되면' 으로 적는다
    const isAccepted = ptBooking.status === PtBookingStatus.ACCEPTED && ptBooking.change_approval_required !== 1;

    if (slotCancelDeadline.is_cancel_deadline_passed === 1) {
        return `${onceNotice} 취소 마감이 지난 시간이라 ${isAccepted ? '바꾸면' : '승인되면'} 취소할 수 없어요.`;
    }

    return `${onceNotice} ${isAccepted ? '바꾸면' : '승인 뒤에는'} ${formatCancelDeadline(slotCancelDeadline.cancel_deadline_at, cancelPolicy)} 취소할 수 있어요.`;
};

// 확정 수업 시간 변경의 승인 기한(원래·바꿀 시각 중 이른 수업 30분 전)과 원래 수업 취소 기한
const getApprovalNotice = (ptBooking, requestedStartedAt) => {
    const earlier = [ptBooking.scheduled_started_at, requestedStartedAt].map(value => Date.parse(`${value.slice(0, 16).replace(' ', 'T')}:00+09:00`));
    const deadline = new Date(Math.min(...earlier) - 30 * 60 * 1000);
    const cancelDeadline = ptBooking.cancel_deadline_at === null
        ? '원래 수업 시작 24시간 전까지 차감 없음'
        : `원래 수업은 ${formatCancelDeadline(ptBooking.cancel_deadline_at, ptBooking.cancel_policy)} 취소 가능`;

    return `승인 기한: ${formatMonthDayTime(deadline)}\n${cancelDeadline}\n트레이너가 승인하기 전까지는 지금 예약이 유지되고, 고른 시간은 잡아 두지 않아요.`;
};

export default function PtBookingRescheduleForm({ptBookingId}) {
    const queryClient = useQueryClient();
    const router = useRouter();
    const goBack = useGoBack(`/pt/requests/${ptBookingId}`);
    const [selectedDate, setSelectedDate] = useState(null);
    const [selectedTime, setSelectedTime] = useState(null);
    const [isTimeConflictOpen, setIsTimeConflictOpen] = useState(false);

    const isQuietFetchRef = useRef(false);
    const getFetchConfig = () => (isQuietFetchRef.current ? {skipAlert: true, skipErrorPage: true} : SKIP_NOT_FOUND_PAGE_REQUEST_CONFIG);

    const {data: ptBooking, isLoading: isBookingLoading, isError: isBookingError, error: bookingError, refetch: refetchBooking} = usePtBookingQuery(ptBookingId, getFetchConfig);
    const isReschedulable = ptBooking !== undefined && ptBooking.is_reschedulable === 1 && !isChangeRequestPending(ptBooking);
    const needsApproval = ptBooking?.change_approval_required === 1;
    const {data: slotDays, isPending: isSlotsPending, isFetching: isSlotsFetching, isError: isSlotsError, error: slotsError, refetch: refetchSlots} = useQuery({
        queryKey: ['pt-booking-slots', Number(ptBookingId)],
        queryFn: () => ptBookingsApi.slots(ptBookingId, getFetchConfig()).then(response => response.data.data),
        staleTime: 0,
        enabled: isReschedulable,
    });

    const rescheduleMutation = useMutation({
        mutationFn: (params) => {
            const config = {...SKIP_NOT_FOUND_PAGE_REQUEST_CONFIG, skipAlertMessages: [PT_BOOKING_NOT_FREE_TIME_MESSAGE]};
            return needsApproval
                ? ptBookingsApi.requestChange(ptBookingId, params, config)
                : ptBookingsApi.reschedule(ptBookingId, params, config);
        },
        onSuccess: () => invalidatePtBookingSchedules(queryClient),
        onError: (error) => {
            setSelectedTime(null);
            if (isRejectedWith(error, PT_BOOKING_NOT_FREE_TIME_MESSAGE)) setIsTimeConflictOpen(true);
            if (isNotFoundError(error)) {
                // 요청 API 가 아직 없는 서버는 404 를 준다. 예약은 방금 받았으니 지워진 것으로 알리지 않는다
                if (needsApproval) {
                    showAlert({title: '지금은 시간 변경 요청을 보낼 수 없어요', description: '잠시 뒤 다시 시도해 주세요. 급하면 트레이너에게 메시지를 보내 주세요.'});
                } else {
                    showAlert({title: DELETED_PT_BOOKING_NOTICE});
                    invalidatePtBookingSchedules(queryClient);
                }
            }
            isQuietFetchRef.current = true;
            Promise.all([refetchBooking(), refetchSlots()]).then(() => {
                isQuietFetchRef.current = false;
            });
        },
    });

    const isDeleted = (isBookingError && isNotFoundError(bookingError)) || (isSlotsError && isNotFoundError(slotsError));
    if (isDeleted || (isBookingError && ptBooking === undefined)) {
        return (
            <>
                <BookingPageHeader title="일정 변경" fallbackHref={`/pt/requests/${ptBookingId}`}/>
                {isDeleted && <DeletedBookingNotice/>}
            </>
        );
    }

    const isSlotsUnavailable = isSlotsError && slotDays === undefined;
    const isDatesLoading = isBookingLoading || (isSlotsPending && !isSlotsUnavailable);
    const days = isDatesLoading || isSlotsUnavailable ? [] : slotDays;
    const {selectedDay, times, availableTime, hasSchedule} = getScheduleSelection(days, selectedDate, selectedTime);
    const isSubmitting = rescheduleMutation.isPending || rescheduleMutation.isSuccess;
    const dateTimeLabel = hasSchedule ? `${formatMonthDayWeekday(selectedDay.date)} ${availableTime}` : '';

    const selectDate = (date) => {
        setSelectedDate(date);
        setSelectedTime(null);
    };

    const submit = async () => {
        const slotCancelDeadline = selectedDay.cancel_deadlines.find(cancelDeadline => cancelDeadline.start_time === availableTime);
        const description = getRescheduleConfirmDescription(ptBooking, selectedDay.cancel_policy, slotCancelDeadline);
        // Figma '일정 변경 / 최종 확인' (1836:26428). 승인이 필요 없는 예약은 서버가 시각을 바로 바꾸므로 "신청" 대신 "바꾼다" 로 적는다
        const change = needsApproval
            ? `기존  ${formatMonthDayFullWeekdayMeridiem(ptBooking.scheduled_started_at)}\n변경  ${formatMonthDayFullWeekdayMeridiem(`${selectedDay.date} ${availableTime}`)}`
            : `기존: ${formatMonthDayWeekday(ptBooking.scheduled_started_at)} ${ptBooking.scheduled_started_at.slice(11, 16)}\n변경: ${dateTimeLabel}`;
        const approvalNotice = needsApproval && getApprovalNotice(ptBooking, `${selectedDay.date} ${availableTime}`);
        const isConfirmed = await showConfirm({
            title: needsApproval ? '일정 변경을 신청할까요?' : '일정을 바꿀까요?',
            description: [change, approvalNotice, description].filter(Boolean).join('\n\n'),
            confirmLabel: needsApproval ? '변경 요청 보내기' : '변경하기',
            cancelLabel: needsApproval ? '현재 예약 유지' : '다시 선택',
        });
        if (isConfirmed) rescheduleMutation.mutate({date: selectedDay.date, start_time: availableTime}, {onSuccess: needsApproval ? showSentRequest : goBack});
    };

    // Figma '일정 변경 / 승인 대기'(1836:26439). [예약 확인]은 목록에서 들어왔어도 예약 상세로 간다
    const showSentRequest = async () => {
        await showAlert({title: '변경 신청을 보냈어요', description: '트레이너가 변경할 시간을 확인하고 있어요.\n승인 전에는 기존 예약이 유지돼요.', buttonLabel: '예약 확인'});
        // 창이 떠 있는 동안 다른 화면으로 갔으면 옮기지 않는다
        if (window.location.pathname !== `/pt/requests/${ptBookingId}/reschedule`) return;

        const previous = window.navigation?.entries()[window.navigation.currentEntry.index - 1];
        if (previous && new URL(previous.url).pathname === `/pt/requests/${ptBookingId}`) router.back();
        else router.replace(`/pt/requests/${ptBookingId}`);
    };

    const canSubmit = isReschedulable && hasSchedule && !isSubmitting;

    return (
        <div className={bookingBottomSpaceClassName}>
            <BookingPageHeader title="일정 변경" fallbackHref={`/pt/requests/${ptBookingId}`}/>

            <main className={bookingContentClassName}>
                <BookingStatusIntro title="언제로 변경할까요?" description={needsApproval ? '예약 후 24시간 이내에 요청할 수 있어요. 트레이너가 승인하면 바뀌고, 변경은 한 번만 돼요.' : '예약 후 24시간 이내에 한 번 변경할 수 있어요.'}/>

                {isBookingLoading ? <CurrentLessonSkeleton/> : <CurrentLesson ptBooking={ptBooking}/>}

                {!isBookingLoading && !isReschedulable ? (
                    <EmptyNotice>{getChangeRequestNotice(ptBooking) ?? '이 예약은 시간을 바꿀 수 없어요'}</EmptyNotice>
                ) : (
                    <>
                        {isDatesLoading ? (
                            <ScheduleDateSelectSkeleton/>
                        ) : (
                            <ScheduleDateSelect dates={days.map(day => ({date: day.date, isClosed: day.slots.length === 0}))} selectedDate={selectedDay ? selectedDay.date : null} onSelect={selectDate}/>
                        )}
                        <ScheduleTimeSelect times={times} selectedTime={availableTime} onSelect={setSelectedTime} onRefresh={() => refetchSlots()} isRefreshing={!isReschedulable || isSlotsFetching}/>
                        {hasSchedule && (
                            <div className="flex items-center justify-between gap-[12px] px-[2px] text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]">
                                <span className={`flex-none font-medium whitespace-nowrap ${secondaryTextClassName}`}>변경할 일정</span>
                                <span className={`min-w-0 text-right font-semibold wrap-anywhere ${primaryTextClassName}`}>{`${dateTimeLabel} - ${formatMinutesOfDay(getMinutesOfDay(availableTime) + ptBooking.lesson_minutes)}`}</span>
                            </div>
                        )}
                    </>
                )}
            </main>

            <BookingBottomBar>
                <button type="button" onClick={submit} disabled={!canSubmit} className={canSubmit ? bookingPrimaryButtonClassName : bookingDisabledButtonClassName}>변경 신청</button>
            </BookingBottomBar>

            <BookingTimeConflictModal isOpen={isTimeConflictOpen} onClose={() => setIsTimeConflictOpen(false)}/>
        </div>
    );
}

function CurrentLesson({ptBooking}) {
    return (
        <div className={`flex flex-col gap-[4px] ${bookingInfoBoxClassName}`}>
            <p className={`font-semibold text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] ${secondaryTextClassName}`}>현재 수업</p>
            <p className={`font-semibold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] ${primaryTextClassName}`}>{`${formatMonthDayWeekday(ptBooking.scheduled_started_at)} ${formatBookingTimeRange(ptBooking)}`}</p>
            <p className={`font-normal wrap-anywhere text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] ${secondaryTextClassName}`}>{`${ptBooking.trainer.name} 트레이너, ${ptBooking.product_name}`}</p>
        </div>
    );
}

function CurrentLessonSkeleton() {
    return (
        <div aria-busy="true" className={`flex flex-col gap-[4px] ${bookingInfoBoxClassName}`}>
            <Skeleton className="my-[3px] h-[12px] w-[48px] rounded-[4px]"/>
            <Skeleton className="my-[4px] h-[16px] w-[180px] max-w-full rounded-[4px]"/>
            <Skeleton className="my-[3px] h-[14px] w-[140px] max-w-full rounded-[4px]"/>
        </div>
    );
}
