'use client';

import {useEffect, useRef, useState} from "react";
import useOpenUserConversation from "@/hooks/useOpenUserConversation";
import {useForm} from "react-hook-form";
import {useRouter} from "next/navigation";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import EmptyNotice from "@/components/app/EmptyNotice";
import {BookingTimeConflictModal} from "@/components/app/ExceptionModals";
import BookingConfirmSheet from "@/components/user/BookingConfirmSheet";
import BookingDoneModal from "@/components/user/BookingDoneModal";
import ChoiceButton from "@/components/app/ChoiceButton";
import InitialLinkCard, {InitialLinkCardSkeleton} from "@/components/user/InitialLinkCard";
import ScheduleDateSelect, {ScheduleDateSelectSkeleton} from "@/components/user/ScheduleDateSelect";
import ScheduleRequestInput from "@/components/user/ScheduleRequestInput";
import ScheduleSubmitBar from "@/components/user/ScheduleSubmitBar";
import ScheduleTimeSelect from "@/components/user/ScheduleTimeSelect";
import PaymentCouponSheet, {getAppliedCouponId, PaymentCouponSummary} from "@/components/user/PaymentCouponSheet";
import {formatPauseRule} from "@/lib/util/pauseRule";
import TossPaymentSheet, {paymentCanceledNotice, paymentRejectedNotice} from "@/components/user/TossPaymentSheet";
import useBookingOptionsQuery from "@/hooks/useBookingOptionsQuery";
import useTrainerQuery from "@/hooks/useTrainerQuery";
import ptBookingsApi from "@/lib/api/ptBookingsApi";
import trainersApi from "@/lib/api/trainersApi";
import userCouponsApi from "@/lib/api/userCouponsApi";
import {FormatPtPurpose, PtPurpose} from "@/enums/types";
import {PT_BOOKING_NOT_FREE_TIME_MESSAGE, TOSS_CARD_REJECTED_CODE, TOSS_PAYMENT_CANCELED_CODES} from "@/lib/util/constants";
import {showAlert, showConfirm} from "@/lib/util/dialog";
import {formatPtPeriodNotice} from "@/lib/util/ptPeriod";
import {findCurrentCenterTrainer, formatCancelDeadline, formatCancelPolicy, formatCareerYears, formatMinutesOfDay, formatMonthDayWeekday, formatPtProductPrice, getGivenNameInitial, getMinutesOfDay, getScheduleSelection, isRejectedWith, toggleEnumValue, isNetworkOrServerError} from "@/lib/util/utils";

const purposes = Object.values(PtPurpose);

const defaultValues = {
    date: null,
    time: null,
    purposes: [],
    description: '',
};

const sectionTitleClassName = 'font-extrabold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const trainerCardClassName = 'mx-[20px] mt-[4px]';

const formClassName = 'mt-[19.34px] px-[17px]';

// 예약 옵션 응답에서 고른 상품(트레이너 등록 상품, PT 결제 묶음)을 찾는다. 옵션에 없으면(그 사이 무료 체험을 신청했거나, 상품을 숨기거나 지운 경우, 이 트레이너의 상품이 아닌 경우) undefined
// requiresPayment: 예약하기 때 토스페이먼츠로 결제하는 상품인지. 서버가 내려준 requires_payment 다 (PtProduct::requiresAppPayment). 운영서버에서 센터가 토스페이먼츠 키를 등록하지 않았으면 결제 상품도 0 이다
// choiceParams: {pt_product_id}
const findBookingChoice = (bookingOptions, choiceParams) => {
    if (choiceParams.pt_ticket_id) {
        const ptTicket = bookingOptions.pt_tickets.find(option => option.id === choiceParams.pt_ticket_id);

        return ptTicket && {name: ptTicket.name, lessonMinutes: ptTicket.lesson_minutes, priceLabel: `잔여 ${ptTicket.remaining_count}회`, requiresPayment: false};
    }

    const product = [...bookingOptions.trial_products, ...bookingOptions.products].find(option => option.id === choiceParams.pt_product_id);
    return product && {
        name: product.name,
        lessonMinutes: product.lesson_minutes,
        priceLabel: formatPtProductPrice(product.price),
        periodNotice: formatPtPeriodNotice(product),
        lessonCountNotice: `PT ${product.lesson_count}회 · ${product.lesson_minutes}분`,
        pauseNotice: formatPauseRule(product.pause_rule),
        requiresPayment: product.requires_payment === 1,
        isTrial: bookingOptions.trial_products.includes(product),
    };
};

// trainerId: 주소의 트레이너 id, choiceParams: 예약(옵션)에서 고른 상품 ({pt_product_id})
// paymentReturn: 토스페이먼츠 결제창에서 돌아온 결과 (성공 {isSuccess: true, paymentKey, orderId, amount}, 실패 {isSuccess: false, code, message}). 결제창을 거치지 않았으면 null
export default function BookingScheduleForm({trainerId, choiceParams, paymentReturn}) {
    const queryClient = useQueryClient();
    const openConversation = useOpenUserConversation();
    const openConversationRef = useRef(openConversation.mutate);
    const router = useRouter();
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    const [payment, setPayment] = useState(null);
    const [isPaymentOpen, setIsPaymentOpen] = useState(false);
    const [isCouponSheetOpen, setIsCouponSheetOpen] = useState(false);
    const [selectedCouponId, setSelectedCouponId] = useState(undefined);
    const [isTimeConflictOpen, setIsTimeConflictOpen] = useState(false);
    // 신청하고 나면 체험 상품이 옵션에서 빠져 누를 때 기억해 둔다
    const [isTrialBooking, setIsTrialBooking] = useState(false);
    const {register, setValue, watch} = useForm({defaultValues});
    const selectedDate = watch('date');
    const selectedTime = watch('time');
    const selectedPurposes = watch('purposes');
    const description = watch('description');

    // 예약 실패 뒤 시간 칸을 다시 받을 때는 사용자가 누른 요청이 아니라서 알림과 오류 화면 없이 부른다 (실패 알림은 예약 신청이 이미 띄웠다)
    const isQuietSlotsFetchRef = useRef(false);

    const {data: trainer, isLoading: isTrainerLoading, isError: isTrainerError, isSuccess: isTrainerSuccess} = useTrainerQuery(trainerId);
    // 시간 칸 요청이 같은 거절(예약할 수 없는 트레이너)을 알림으로 띄워서 옵션 요청은 알림을 띄우지 않는다
    const {data: bookingOptions, isLoading: isOptionsLoading, isError: isOptionsError} = useBookingOptionsQuery(trainerId, {skipAlert: true});
    const {data: slotDays, isPending: isSlotsPending, isError: isSlotsError, isFetching: isSlotsFetching, refetch: refetchSlots} = useQuery({
        queryKey: ['availability-slots', Number(trainerId), choiceParams],
        queryFn: () => trainersApi.slots(trainerId, choiceParams, isQuietSlotsFetchRef.current ? {skipAlert: true, skipErrorPage: true} : {}).then(response => response.data.data),
        staleTime: 0,
        enabled: isTrainerSuccess,
    });

    // 신청이 생긴 뒤 (결제 없는 신청, 결제 승인)
    const invalidateAfterBooking = () => {
        // 신청내역에 대기 신청이 생기고, 그 시각이 이 트레이너의 시간표와 시간 칸에서 마감되며, 무료 체험 신청 가능 여부가 바뀐다 (07 화면별 API 30)
        // 결제한 신청은 대표 결제 내역, 트레이너 이번달 결제에도 생긴다 (다른 앱 화면이라 그 화면을 열 때 새로 받는다)
        queryClient.invalidateQueries({queryKey: ['pt-bookings']});
        queryClient.invalidateQueries({queryKey: ['trainers', Number(trainerId)]});
        queryClient.invalidateQueries({queryKey: ['availabilities', Number(trainerId)]});
        // 이 화면은 예약완료 모달 뒤 홈으로 떠난다. 지금 보고 있는 시간 칸과 예약 옵션은 다시 받지 않고 낡은 것으로만 표시한다 (다음에 열 때 새로 받는다)
        queryClient.invalidateQueries({queryKey: ['availability-slots', Number(trainerId)], refetchType: 'none'});
        queryClient.invalidateQueries({queryKey: ['pt-booking-options', Number(trainerId)], refetchType: 'none'});
    };

    // 그 사이 다른 회원이 같은 시간을 신청했거나 무료 체험 신청 가능 여부가 바뀌었으면 서버 문구(axios 알림) 뒤 시트를 닫고 시간 칸과 옵션을 다시 받는다
    // 고른 시간이 마감된 거절이면 알림 대신 예약 시간 충돌 모달(12:20941)을 띄운다. [다른 시간 선택] 은 모달을 닫고 다시 받은 시간 칸에서 고르게 한다
    // 상품을 숨겼거나 트레이너가 휴직하면 다시 받기도 같은 이유로 거절된다. 알림을 한 번 더 띄우지 않고, 받아둔 화면도 지우지 않는다 (아래 처음 불러오기 실패 확인)
    // 결제 주문과 결제 승인의 거절도 같다 (결제 승인이 거절되면 토스 결제는 승인되지 않아 돈이 빠져나가지 않는다)
    const handleBookingError = (error) => {
        setIsConfirmOpen(false);
        setIsPaymentOpen(false);
        setIsCouponSheetOpen(false);
        if (isRejectedWith(error, PT_BOOKING_NOT_FREE_TIME_MESSAGE)) setIsTimeConflictOpen(true);
        queryClient.invalidateQueries({queryKey: ['pt-booking-options', Number(trainerId)]});
        queryClient.invalidateQueries({queryKey: ['user-coupons', 'for-payment']});
        isQuietSlotsFetchRef.current = true;
        refetchSlots().then(() => {
            isQuietSlotsFetchRef.current = false;
        });
    };

    // 고른 시간이 마감된 거절은 알림 대신 예약 시간 충돌 모달을 띄운다 (세 요청 같다)
    const bookingRequestConfig = {skipAlertMessages: [PT_BOOKING_NOT_FREE_TIME_MESSAGE]};

    // 새로고침을 눌렀는데 못 받으면 고른 날짜를 둔 채 다시 시도할 수 있게 한다 (Figma 'PT / 일정 새로고침 오류' 1836:26239)
    const refreshSlots = async () => {
        isQuietSlotsFetchRef.current = true;
        const {isError} = await refetchSlots();
        isQuietSlotsFetchRef.current = false;
        if (isError && await showConfirm({title: '시간표를 불러오지 못했어요', description: '연결 상태를 확인한 후 다시 시도해 주세요.\n선택한 날짜와 수업은 그대로 남아 있어요.', confirmLabel: '다시 시도'})) refreshSlots();
    };

    const bookingMutation = useMutation({
        mutationFn: (params) => ptBookingsApi.store(params, {...bookingRequestConfig, skipErrorPage: true}).then(response => response.data.data),
        onSuccess: invalidateAfterBooking,
        onError: async (error) => {
            handleBookingError(error);
            // 응답을 못 받으면 신청이 됐는지 알 수 없다 (Figma '예약 / 응답 지연' 1836:26384)
            if (isNetworkOrServerError(error) && await showConfirm({title: '신청 여부를 확인해 주세요', description: '센터의 응답이 늦어지고 있어요.\n다시 신청하기 전에 신청 내역을 확인해 주세요.', confirmLabel: '신청 내역'})) router.push('/pt/requests');
        },
    });

    // 결제 주문. 만들면 예약확정 시트를 닫고 결제 시트를 연다
    const orderMutation = useMutation({
        mutationFn: ({params}) => ptBookingsApi.storeOrder(params, bookingRequestConfig).then(response => response.data.data),
        onSuccess: (order, {params, productPriceLabel}) => {
            setIsConfirmOpen(false);
            setIsCouponSheetOpen(false);
            setPayment({order, params, productPriceLabel});
            setIsPaymentOpen(true);
        },
        onError: handleBookingError,
    });

    // 결제 승인. 결제창에서 돌아오면 부른다. 응답은 결제 없는 신청과 같은 신청 한 건이다
    const confirmMutation = useMutation({
        mutationFn: (params) => ptBookingsApi.confirmOrder(params, bookingRequestConfig).then(response => response.data.data),
        onSuccess: () => {
            invalidateAfterBooking();
            queryClient.invalidateQueries({queryKey: ['user-coupons']});
            queryClient.invalidateQueries({queryKey: ['points']});
            queryClient.invalidateQueries({queryKey: ['coupons']});
        },
        onError: handleBookingError,
    });

    // 결제창에서 돌아온 결과는 처음 한 번만 처리하고 주소에서 지운다 (주소를 바꿔도 이 화면은 그대로 남아 승인 결과와 모달이 이어진다)
    const handledPaymentReturnRef = useRef(false);

    useEffect(() => {
        if (paymentReturn === null || handledPaymentReturnRef.current) return;

        handledPaymentReturnRef.current = true;

        if (paymentReturn.isSuccess) {
            confirmMutation.mutate({payment_key: paymentReturn.paymentKey, order_id: paymentReturn.orderId, amount: paymentReturn.amount});
        } else if (TOSS_PAYMENT_CANCELED_CODES.includes(paymentReturn.code)) {
            showConfirm({...paymentCanceledNotice, cancelLabel: null});
        } else if (paymentReturn.code === TOSS_CARD_REJECTED_CODE) {
            showConfirm({...paymentRejectedNotice, cancelLabel: null});
        } else {
            showAlert({title: '결제하지 못했어요', description: paymentReturn.message});
        }

        router.replace(`/trainers/${trainerId}/booking/schedule?pt_product_id=${choiceParams.pt_product_id}`, {scroll: false});
    }, [paymentReturn, confirmMutation, router, trainerId, choiceParams]);

    // 처음 불러오기가 실패했으면(받아 둔 값이 없으면) 그릴 것이 없다. 실패 문구(이 헬스장의 트레이너가 아닙니다, 예약할 수 없는 상품입니다 등)는 axiosInstance 가 알림으로 띄운다
    // 받아 둔 값이 있는데 다시 받기만 실패했으면 받아 둔 값으로 계속 그린다
    const isFirstLoadFailed = (isTrainerError && trainer === undefined) || (isOptionsError && bookingOptions === undefined) || (isSlotsError && slotDays === undefined);

    const choice = isOptionsLoading || isFirstLoadFailed ? undefined : findBookingChoice(bookingOptions, choiceParams);
    // 예약을 보냈거나 마친 뒤에는 다시 받은 옵션에서 고른 상품이 빠져도(무료 체험을 신청해 그 상품이 옵션에서 빠진 경우 등) 화면을 그대로 둔다
    // 결제는 주문을 만드는 동안, 결제 시트가 열린 동안, 결제창에서 돌아와 승인하는 동안과 승인한 뒤다
    const isPaying = orderMutation.isPending || isPaymentOpen || confirmMutation.isPending || confirmMutation.isSuccess;
    const isSubmitting = bookingMutation.isPending || bookingMutation.isSuccess || isPaying;
    const isChoiceUnavailable = !isOptionsLoading && !isFirstLoadFailed && choice === undefined && !isSubmitting;

    const isPaymentChoice = choice !== undefined && choice.requiresPayment;
    const {data: paymentCoupons, isFetching: isCouponsFetching, refetch: refetchCoupons} = useQuery({
        queryKey: ['user-coupons', 'for-payment', choiceParams.pt_product_id],
        queryFn: () => userCouponsApi.forPayment({pt_product_id: choiceParams.pt_product_id}).then(response => response.data.data),
        staleTime: 0,
        enabled: isPaymentChoice,
    });

    const isDatesLoading = isSlotsPending;
    const bookableDays = isDatesLoading || isFirstLoadFailed ? [] : slotDays;
    const {selectedDay, times, availableTime, hasSchedule} = getScheduleSelection(bookableDays, selectedDate, selectedTime);
    const hasSelectedDay = selectedDay !== undefined;

    // 예약확정 시트가 떠 있는 동안 다시 받은 시간 칸(네트워크 재연결 등)에서 고른 날짜나 시간이 빠지면, 빠진 선택을 풀고 시트를 닫는다
    // 보내는 중이거나 마친 뒤에는 빠진 시각이 이 예약일 수 있어 그대로 둔다
    useEffect(() => {
        if (!isConfirmOpen || isSubmitting || hasSchedule) return;

        if (!hasSelectedDay) setValue('date', null);
        setValue('time', null);
        setIsConfirmOpen(false);
    }, [isConfirmOpen, isSubmitting, hasSchedule, hasSelectedDay, setValue]);

    // Figma '예약 / 가능 시간 없음' (1838:16362). 예약할 수 있는 날이 하나도 없을 때 한 번만 알린다
    const isAllClosed = bookableDays.length > 0 && bookableDays.every(day => day.slots.length === 0);
    const hasNoticedAllClosedRef = useRef(false);
    useEffect(() => {
        // 다시 받는 중인 예전 값이나 신청 중, 완료 창 위로는 띄우지 않는다
        // 시간 충돌 창이 떠 있으면 닫은 뒤에 알린다
        if (!isAllClosed || isTrainerLoading || isSlotsFetching || isSubmitting || isTimeConflictOpen || hasNoticedAllClosedRef.current) return;
        hasNoticedAllClosedRef.current = true;

        if (trainer?.can_message === 0) {
            showAlert({title: '예약 가능한 시간이 없어요', description: '다른 날짜를 선택해 주세요.'});
            return;
        }

        showConfirm({
            title: '예약 가능한 시간이 없어요',
            description: '다른 날짜를 선택하거나\n트레이너에게 일정을 문의해 주세요.',
            cancelLabel: '다른 날짜',
            confirmLabel: '메시지 보내기',
        }).then(isConfirmed => isConfirmed && openConversationRef.current(Number(trainerId)));
    }, [isAllClosed, isTrainerLoading, isSlotsFetching, isSubmitting, isTimeConflictOpen, trainerId, trainer]);

    if (isFirstLoadFailed) return null;

    const currentCenter = isTrainerLoading ? undefined : findCurrentCenterTrainer(trainer.centers).center;
    const trainerValues = isTrainerLoading ? undefined : {
        initial: getGivenNameInitial(trainer.name),
        name: `${trainer.name} 트레이너`,
        centerName: currentCenter.name,
        careerLabel: trainer.trainer_profile.career_years === null ? '' : formatCareerYears(trainer.trainer_profile.career_years),
        // 트레이너의 예약 변경·취소 설정. 끈 항목은 승인된 예약에 막혀서 예약확정 시트 안내가 바뀐다
        allowsReschedule: trainer.trainer_profile.allows_booking_reschedule === 1,
    };

    const trainerCard = isTrainerLoading ? (
        <InitialLinkCardSkeleton linkLabel="시간표 보기" variant="trainer" className={trainerCardClassName}/>
    ) : (
        <InitialLinkCard initial={trainerValues.initial} name={trainerValues.name} description={trainerValues.centerName} href={`/trainers/${trainerId}/schedule`} linkLabel="시간표 보기" variant="trainer" className={trainerCardClassName}/>
    );

    if (isChoiceUnavailable) {
        return (
            <>
                {trainerCard}
                {/* 고른 상품을 예약할 수 없게 된 경우(무료 체험을 이미 신청했거나, 상품을 숨기거나 지운 경우)는 Figma 에 빈 화면 시안이 없어 안내 한 줄로 둔다 (예약(일정)_회원 1:8162. 사용자 지시 11-27, 정해야할것 확정된 것 연동-7) */}
                <EmptyNotice className={formClassName}>예약할 수 없는 상품이에요. 상품을 다시 골라 주세요</EmptyNotice>
            </>
        );
    }

    const canBook = hasSchedule && choice !== undefined && !isSubmitting;
    const isCouponsReady = !isPaymentChoice || (paymentCoupons !== undefined && !isCouponsFetching);
    const dateLabel = hasSchedule ? formatMonthDayWeekday(selectedDay.date) : '';
    const dateTimeLabel = hasSchedule ? `${dateLabel} ${availableTime}` : '';
    // 예약확정 시트의 끝 시각은 시작에 고른 상품의 1회 시간(lesson_minutes)을 더한다
    const timeLabel = hasSchedule && choice !== undefined ? `${availableTime} - ${formatMinutesOfDay(getMinutesOfDay(availableTime) + choice.lessonMinutes)}` : '';
    const slotCancelDeadline = hasSchedule ? selectedDay.cancel_deadlines.find(cancelDeadline => cancelDeadline.start_time === availableTime) : undefined;
    const bookedBooking = bookingMutation.isSuccess ? bookingMutation.data : confirmMutation.data;
    const isBooked = bookedBooking !== undefined;

    const selectDate = (date) => {
        setValue('date', date);
        // 날짜를 바꾸면 고른 시간을 비운다 (07 프론트 연동 때 바꿀 것)
        setValue('time', null);
    };

    // 보내는 순서는 고른 순서가 아니라 운동 목적 순서로 맞춘다
    const togglePurpose = (purpose) => setValue('purposes', toggleEnumValue(selectedPurposes, purpose, purposes));

    const openConfirm = () => {
        setIsConfirmOpen(true);
        setIsTrialBooking(choice?.isTrial === true);
        if (isPaymentChoice) refetchCoupons();
    };

    const submit = () => {
        const params = {
            trainer_id: Number(trainerId),
            ...choiceParams,
            date: selectedDay.date,
            start_time: availableTime,
            purposes: selectedPurposes,
            description,
            cancel_policy: selectedDay.cancel_policy,
            cancel_hours: selectedDay.cancel_hours,
        };

        if (choice.requiresPayment) {
            orderMutation.mutate({params: {...params, user_coupon_id: getAppliedCouponId(paymentCoupons, selectedCouponId)}, productPriceLabel: choice.priceLabel});
            return;
        }

        bookingMutation.mutate(params);
    };

    const applyCoupon = (couponId) => {
        setSelectedCouponId(couponId);

        if (couponId === payment.params.user_coupon_id) {
            setIsCouponSheetOpen(false);
            return;
        }

        orderMutation.mutate({params: {...payment.params, user_coupon_id: couponId}, productPriceLabel: payment.productPriceLabel});
    };

    const getPaymentReturnUrl = (result) => `${window.location.origin}/trainers/${trainerId}/booking/schedule?pt_product_id=${choiceParams.pt_product_id}&payment_result=${result}`;

    return (
        <>
            {trainerCard}

            <div className={`${formClassName} flex flex-col gap-y-[32px]`}>
                {isDatesLoading ? (
                    <ScheduleDateSelectSkeleton/>
                ) : (
                    <ScheduleDateSelect dates={bookableDays.map(day => ({date: day.date, isClosed: day.slots.length === 0}))} selectedDate={selectedDay ? selectedDay.date : null} onSelect={selectDate}/>
                )}
                <ScheduleTimeSelect times={times} selectedTime={availableTime} onSelect={time => setValue('time', time)} onRefresh={refreshSlots} isRefreshing={isSlotsPending || isSlotsFetching}/>

                <section>
                    <h2 className={sectionTitleClassName}>운동 목적</h2>
                    <div role="group" aria-label="운동 목적" className="mt-[12px] grid grid-cols-2 gap-[8px]">
                        {purposes.map(purpose => (
                            <ChoiceButton key={purpose} role="checkbox" isSelected={selectedPurposes.includes(purpose)} onSelect={() => togglePurpose(purpose)}>
                                {FormatPtPurpose[purpose]}
                            </ChoiceButton>
                        ))}
                    </div>
                </section>

                <ScheduleRequestInput registration={register('description')} length={description.length}/>
            </div>

            <ScheduleSubmitBar summary={dateTimeLabel} price={choice === undefined ? '' : choice.priceLabel} canSubmit={canBook} onSubmit={openConfirm} aria-haspopup="dialog" aria-expanded={isConfirmOpen}>
                예약하기
            </ScheduleSubmitBar>

            {/* 예약 신청 시트는 트레이너 상세와 고른 상품을 받은 뒤에 그린다 (둘 다 받아야 예약 신청을 누를 수 있다). 고른 일정이 빠진 사이에는 예약 신청을 막는다 */}
            {!isTrainerLoading && choice !== undefined && (
                <BookingConfirmSheet
                    isOpen={isConfirmOpen}
                    onClose={() => setIsConfirmOpen(false)}
                    onConfirm={submit}
                    canConfirm={hasSchedule && !isSubmitting && isCouponsReady}
                    initial={trainerValues.initial}
                    trainerName={trainerValues.name}
                    centerName={trainerValues.centerName}
                    dateLabel={dateLabel}
                    timeLabel={timeLabel}
                    productName={choice.name}
                    periodNotice={choice.periodNotice}
                    agreementRows={choice.requiresPayment ? [choice.lessonCountNotice, choice.pauseNotice].filter(Boolean) : null}
                    allowsReschedule={trainerValues.allowsReschedule}
                    cancelPolicyLabel={hasSchedule ? formatCancelPolicy(selectedDay.cancel_policy, selectedDay.cancel_hours) : ''}
                    cancelDeadlineLabel={hasSchedule ? formatCancelDeadline(slotCancelDeadline.cancel_deadline_at, selectedDay.cancel_policy) : ''}
                    isCancelDeadlinePassed={hasSchedule && slotCancelDeadline.is_cancel_deadline_passed === 1}
                />
            )}
            {/* 예약완료 모달은 바텀시트 위에 겹쳐 뜬다. 뒤에 렌더해서 시트 위에 보인다. 신청 응답과 트레이너 상세로 그려서 고른 상품과 상관없이 남는다 */}
            {!isTrainerLoading && (
                <BookingDoneModal isTrial={isTrialBooking} isOpen={isBooked} trainerId={trainerId} initial={trainerValues.initial} trainerName={trainerValues.name} careerLabel={trainerValues.careerLabel} ptBookingId={isBooked ? bookedBooking.id : null}/>
            )}
            {payment !== null && (
                <TossPaymentSheet
                    isOpen={isPaymentOpen}
                    onClose={() => setIsPaymentOpen(false)}
                    order={payment.order}
                    productPriceLabel={payment.productPriceLabel}
                    periodNotice={choice?.periodNotice}
                    isOrderPending={orderMutation.isPending}
                    successUrl={getPaymentReturnUrl('success')}
                    failUrl={getPaymentReturnUrl('fail')}
                >
                    <PaymentCouponSummary
                        coupons={paymentCoupons}
                        appliedCouponId={payment.params.user_coupon_id}
                        discountAmount={payment.order.discount_amount}
                        paymentAmount={payment.order.amount}
                        onOpen={() => setIsCouponSheetOpen(true)}
                        isDisabled={orderMutation.isPending}
                    />
                </TossPaymentSheet>
            )}
            {payment !== null && (
                <PaymentCouponSheet
                    isOpen={isCouponSheetOpen}
                    onClose={() => setIsCouponSheetOpen(false)}
                    coupons={paymentCoupons}
                    appliedCouponId={payment.params.user_coupon_id}
                    productPriceLabel={payment.productPriceLabel}
                    onApply={applyCoupon}
                    isApplyPending={orderMutation.isPending}
                />
            )}
            <BookingTimeConflictModal isOpen={isTimeConflictOpen} onClose={() => setIsTimeConflictOpen(false)}/>
        </>
    );
}
