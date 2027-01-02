'use client';

import {Fragment} from "react";
import Link from "next/link";
import {useSearchParams} from "next/navigation";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import Skeleton from "@/components/app/Skeleton";
import {BookingLessonCardSkeleton, PtBookingLessonCard} from "@/components/user/BookingLessonCard";
import {
    BookingBottomBar,
    BookingInfoRows,
    BookingPageHeader,
    BookingSection,
    BookingStatusIntro,
    BookingStatusIntroSkeleton,
    DeletedBookingNotice,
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
} from "@/components/user/BookingDetailParts";
import useCancelPendingBooking from "@/hooks/useCancelPendingBooking";
import useOpenUserConversation from "@/hooks/useOpenUserConversation";
import useTrainerQuery from "@/hooks/useTrainerQuery";
import usePtBookingQuery, {ptBookingQueryKey} from "@/hooks/usePtBookingQuery";
import ptBookingsApi from "@/lib/api/ptBookingsApi";
import {BACKGROUND_REQUEST_CONFIG, SKIP_NOT_FOUND_PAGE_REQUEST_CONFIG} from "@/lib/util/constants";
import {showAlert, showConfirm} from "@/lib/util/dialog";
import {formatCancelDeadline, formatCancelPolicy, formatMonthDayFullWeekdayMeridiem, formatMonthDayTime, formatMonthDayWeekday, formatTime, getCancelDeadlineChunks, invalidatePtBookingSchedules, isNotFoundError} from "@/lib/util/utils";

function LineChunks({chunks}) {
    return chunks.map((chunk, index) => (
        <Fragment key={chunk}>
            {index > 0 && ' '}
            <span className="inline-block">{chunk}</span>
        </Fragment>
    ));
}

// '오후 11시 59분까지 마감' 이 되지 않게 끝의 '까지' 를 뗀다
const getClosedDeadlineChunks = (ptBooking) => {
    const chunks = getCancelDeadlineChunks(ptBooking.cancel_deadline_at, ptBooking.cancel_policy);

    return [...chunks.slice(0, -1), `${chunks.at(-1).replace(/까지$/, '')} 마감`];
};

const getCancelValue = (ptBooking) => {
    if (ptBooking.cancel_deadline_at === null) return '수업 시작 24시간 이내 취소 시\n불이익이 발생할 수 있어요.';

    if (ptBooking.is_cancel_deadline_passed === 1) {
        return <><LineChunks chunks={getClosedDeadlineChunks(ptBooking)}/>{'\n'}마감 이후에는 센터에 문의해 주세요.</>;
    }

    return <><LineChunks chunks={getCancelDeadlineChunks(ptBooking.cancel_deadline_at, ptBooking.cancel_policy)}/>{'\n'}차감 없이 취소할 수 있어요.</>;
};

// 이 예약에 적용되는 취소 규정 (예약할 때의 값). 규정이 없는 예전 예약은 24시간 안내를 그대로 보인다
const showCancelRule = (ptBooking) => showAlert({
    title: '이용권 취소 규정',
    description: ptBooking.cancel_policy === null
        ? '수업 시작 24시간 이내 취소 시 불이익이 발생할 수 있어요.'
        : `${formatCancelPolicy(ptBooking.cancel_policy, ptBooking.cancel_hours)} 차감 없이 취소할 수 있어요.`,
});

const getPolicyRows = (ptBooking) => {
    const rescheduleValue = ptBooking.cancel_deadline_at === null ? '예약 후 24시간 이내 1회 가능' : <LineChunks chunks={['예약 후 24시간 이내,', '취소 마감 전 1회 가능']}/>;

    return [
        {key: 'reschedule', label: '일정 변경', value: ptBooking.rescheduled_at ? '1회 변경을 이미 사용했어요' : ptBooking.trainer_allows_reschedule === 1 ? rescheduleValue : '트레이너가 일정 변경을 받지 않아요'},
        {key: 'cancel', label: '예약 취소', value: getCancelValue(ptBooking)},
    ];
};

const getPendingCancelRows = (ptBooking) => [
    {
        key: 'cancel',
        label: '예약 취소',
        value: (
            <>
                승인 전에는 언제든 가능{'\n'}
                {ptBooking.is_cancel_deadline_passed === 1
                    ? <LineChunks chunks={['취소 마감이 지나', '승인되면 취소할 수 없어요']}/>
                    : <LineChunks chunks={['승인 뒤에는', ...getCancelDeadlineChunks(ptBooking.cancel_deadline_at, ptBooking.cancel_policy)]}/>}
            </>
        ),
    },
];

const getChangeRequestRows = (ptBooking) => [
    {key: 'requested', label: '변경할 일정', value: `${formatMonthDayWeekday(ptBooking.change_request.requested_started_at)} ${formatTime(ptBooking.change_request.requested_started_at)}`},
    {key: 'trainer', label: '트레이너 승인', value: '확인 대기', isHighlighted: true},
    {key: 'approval', label: '승인 기한', value: formatMonthDayTime(ptBooking.change_request.approval_deadline_at)},
    {key: 'cancel', label: '취소 기한', value: ptBooking.cancel_deadline_at === null ? '시작 24시간 전까지 차감 없음' : formatCancelDeadline(ptBooking.cancel_deadline_at, ptBooking.cancel_policy)},
];

// Figma 일정 변경 / 반려(1836:26461) 의 글자. 시안은 창이지만 언제 뜨는지 정해지지 않아 상세의 요청 구역에 적는다
const getRejectedChangeText = (ptBooking) => {
    const current = formatMonthDayFullWeekdayMeridiem(ptBooking.scheduled_started_at);
    const reason = ptBooking.change_request.reject_reason;

    return `변경하려는 시간에 수업이 어려워요.\n기존 수업은 ${current}${current.endsWith('분') ? '이에요' : '예요'}.${reason ? `\n사유: ${reason}` : ''}`;
};

// 한 예약은 한 번만 바꿀 수 있어 횟수는 늘 1회다
const getApprovedChangeRows = (ptBooking) => {
    const previous = ptBooking.change_request.previous_started_at;

    return [
        {key: 'previous', label: '이전 일정', value: `${formatMonthDayWeekday(previous)} ${formatTime(previous)}`},
        {key: 'count', label: '변경 횟수', value: '1회 사용', isHighlighted: true},
    ];
};

const progressApprovalValues = {pending: '확인 대기', start_passed: '미승인', expired: '신청 종료', rejected: '반려'};
const getProgressRows = (view) => [
    {key: 'request', label: '예약 신청', value: '접수 완료'},
    {key: 'approval', label: '트레이너 승인', value: progressApprovalValues[view.kind], isHighlighted: view.kind !== 'start_passed' && view.kind !== 'expired'},
];

// 반려는 신청 결과 아래에 따로 그린다
const progressViewKinds = Object.keys(progressApprovalValues).filter(kind => kind !== 'rejected');

// ptBookingId: 주소의 신청 id
export default function PtBookingDetail({ptBookingId}) {
    // 승인 상세의 [예약 관리]는 같은 주소에 view=manage 를 붙여 연다 (뒤로가기가 승인 상세로 돌아온다)
    const isManaging = useSearchParams().get('view') === 'manage';
    const {data: ptBooking, isLoading, isError, error} = usePtBookingQuery(ptBookingId, () => SKIP_NOT_FOUND_PAGE_REQUEST_CONFIG);
    const isDeleted = isError && isNotFoundError(error);

    if (isLoading) return <PtBookingDetailSkeleton/>;

    // 지운 신청은 헤더 아래에 안내한다. 보는 중에 지워져 다시 받기가 404 여도 받아둔 예약 대신 안내한다
    // 다른 실패로 처음 불러오기가 실패했으면 그릴 것이 없다. 실패 문구(내 신청만 볼 수 있습니다 등)는 axiosInstance 가 알림으로 띄운다. 돌아갈 수 있게 헤더만 둔다
    // 다시 받기만 실패했으면 받아 둔 예약으로 계속 그린다
    if (isDeleted || (isError && ptBooking === undefined)) {
        return (
            <>
                <BookingPageHeader title="예약 상세" fallbackHref="/pt/requests"/>
                {isDeleted && <DeletedBookingNotice/>}
            </>
        );
    }

    const view = getPtBookingView(ptBooking);
    // 시간 변경 요청을 기다리는 동안은 Figma 일정 변경 / 요청 상세(1836:37709) 모양이다. 목록, 취소 화면도 view 를 쓰므로 여기서만 바꾼다
    const isChangeWaiting = view.kind === 'confirmed' && isChangeRequestPending(ptBooking);
    const isChangeRejected = view.kind === 'confirmed' && ptBooking.change_request?.status === 'REJECTED';
    // 변경이 승인된 수업은 Figma 일정 변경 / 승인 상세(1836:37761) 모양이다. 수업 시작이 지났거나 이전 일정을 주지 않는 서버에서는 예약 관리 그대로다
    const isChangeApproved = view.kind === 'confirmed' && !isManaging && ptBooking.is_start_passed === 0 && Boolean(ptBooking.change_request?.previous_started_at);
    const isManageView = view.kind === 'confirmed' && !isChangeApproved;
    const intro = isChangeWaiting
        ? {chip: {label: '변경 승인 대기', tone: 'neutral'}, title: '일정 변경을 신청했어요', description: '승인될 때까지 기존 수업을 유지해요.'}
        : isChangeApproved
            ? {chip: {label: '일정 변경 완료', tone: 'neutral'}, title: '새 일정이 확정됐어요', description: '변경된 수업 날짜와 시간을 확인해 주세요.'}
            : view;
    // 승인 없이 끝난 신청이 보유 이용권이면 잡아 둔 회차가 풀린다 (Figma 2186:47190)
    const isReturned = view.kind === 'expired' && Boolean(ptBooking.pt_ticket_id);

    return (
        <div className={bookingBottomSpaceClassName}>
            <BookingPageHeader title={isChangeWaiting || isChangeApproved ? '예약 상세' : view.pageTitle} fallbackHref="/pt/requests"/>

            <main className={bookingContentClassName}>
                <BookingStatusIntro chip={intro.chip} title={isReturned ? 'PT 1회가 돌아왔어요' : intro.title} description={intro.description}/>

                <BookingSection title={isChangeWaiting ? '현재 예약' : isChangeApproved ? '변경된 수업' : view.sectionTitle}>
                    <PtBookingLessonCard ptBooking={ptBooking}/>
                </BookingSection>

                {isChangeApproved && (
                    <BookingSection title="일정 변경 내역">
                        <BookingInfoRows rows={getApprovedChangeRows(ptBooking)}/>
                    </BookingSection>
                )}
                {isChangeWaiting && (
                    <>
                        <BookingSection title="변경 신청 내역">
                            <BookingInfoRows rows={getChangeRequestRows(ptBooking)}/>
                        </BookingSection>
                        {/* 피그마에 없는 예비 시안: 시안의 아래 버튼은 문의하기, 신청 내역이라 철회와 취소는 여기 둔다 */}
                        <ChangeWaitingActions ptBooking={ptBooking}/>
                    </>
                )}
                {isChangeRejected && (
                    <BookingSection title="기존 예약을 유지해요">
                        <p className={`${bookingInfoBoxClassName} break-keep whitespace-pre-line wrap-anywhere text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]`}>{getRejectedChangeText(ptBooking)}</p>
                        <div className="grid"><InquiryButton trainerId={ptBooking.trainer_id}/></div>
                    </BookingSection>
                )}
                {view.kind === 'confirmed' && !isChangeWaiting && !isChangeRejected && getChangeRequestNotice(ptBooking) && (
                    <BookingSection title="시간 변경 요청">
                        <p className={`${bookingInfoBoxClassName} break-keep wrap-anywhere text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]`}>{getChangeRequestNotice(ptBooking)}</p>
                    </BookingSection>
                )}
                {isManageView && (
                    <BookingSection title="예약 변경·취소 안내">
                        <BookingInfoRows rows={getPolicyRows(ptBooking)}/>
                    </BookingSection>
                )}
                {isManageView && (
                    <button type="button" onClick={() => showCancelRule(ptBooking)} className={`${bookingSecondaryButtonClassName} w-full flex-none`}>이용권 취소 규정 보기</button>
                )}
                {view.kind === 'pending' && ptBooking.cancel_deadline_at !== null && (
                    <BookingSection title="예약 취소 안내">
                        <BookingInfoRows rows={getPendingCancelRows(ptBooking)}/>
                    </BookingSection>
                )}
                {isReturned && (
                    <BookingSection title="보유 PT 이용권">
                        <p className={`${bookingInfoBoxClassName} break-keep text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]`}>수업을 진행하지 않아 차감된 회차가 없어요.</p>
                    </BookingSection>
                )}
                {progressViewKinds.includes(view.kind) && !isReturned && (
                    <BookingSection title="예약 진행 상황">
                        <BookingInfoRows rows={getProgressRows(view)}/>
                    </BookingSection>
                )}
                {view.kind === 'rejected' && (
                    <>
                        <BookingSection title="신청 결과">
                            <BookingInfoRows rows={[{key: 'status', label: '예약 상태', value: '미확정', isHighlighted: true}]}/>
                        </BookingSection>
                        {/* 피그마에 없는 예비 시안: 시안에 맞추기 전의 진행 상황과 신청 내역 링크를 아래에 남긴다 */}
                        <BookingSection title="예약 진행 상황">
                            <BookingInfoRows rows={getProgressRows(view)}/>
                        </BookingSection>
                        <Link href="/pt/requests" className="mt-[16px] block text-center font-semibold underline text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">신청 내역</Link>
                    </>
                )}
                {view.kind === 'canceled' && (
                    <BookingSection title="처리 내역">
                        <BookingInfoRows rows={[{key: 'status', label: '예약 상태', value: '취소 완료'}]}/>
                    </BookingSection>
                )}
                {getRefundNotice(ptBooking) && (
                    <BookingSection title="결제 환불">
                        <p className={`${bookingInfoBoxClassName} break-keep text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]`}>{getRefundNotice(ptBooking)}</p>
                    </BookingSection>
                )}
                {view.kind === 'pending' && ptBooking.approval_deadline_at && (
                    <div className={`flex flex-col gap-[8px] ${bookingInfoBoxClassName}`}>
                        <div className="flex items-center justify-between gap-[12px] font-semibold text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]">
                            <span className="text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">신청·승인 마감</span>
                            <span className="text-[color:var(--prot-color-brand-primary)] dark:text-[color:var(--prot-dark-brand-primary)]">{formatMonthDayTime(ptBooking.approval_deadline_at)}</span>
                        </div>
                        <p className="text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-color-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">수업 30분 전까지 승인되지 않으면 신청이 종료돼요. 승인 전에는 신청을 철회할 수 있어요.</p>
                    </div>
                )}
            </main>

            <BookingBottomBar>
                <PtBookingDetailActions ptBooking={ptBooking} viewKind={isChangeApproved ? 'change_approved' : view.kind}/>
            </BookingBottomBar>
        </div>
    );
}

function InquiryButton({trainerId}) {
    const openConversation = useOpenUserConversation();
    const {data: trainer} = useTrainerQuery(trainerId, BACKGROUND_REQUEST_CONFIG);
    const isBlocked = trainer?.can_message === 0;

    return <button type="button" onClick={() => openConversation.mutate(trainerId)} disabled={openConversation.isPending || openConversation.isSuccess || isBlocked} className={`${bookingSecondaryButtonClassName} disabled:cursor-default ${isBlocked ? 'opacity-40' : ''}`}>문의하기</button>;
}

// 시간 변경 요청을 기다리는 동안의 철회와 수업 취소. 취소는 마감 안이면 그대로 바로 한다
function ChangeWaitingActions({ptBooking}) {
    const queryClient = useQueryClient();
    const withdrawMutation = useMutation({
        mutationFn: () => ptBookingsApi.withdrawChange(ptBooking.id, SKIP_NOT_FOUND_PAGE_REQUEST_CONFIG),
        // 이 화면에 머물러 상세(['pt-booking', id])도 다시 받는다
        onSettled: () => Promise.all([
            invalidatePtBookingSchedules(queryClient),
            queryClient.invalidateQueries({queryKey: ptBookingQueryKey(ptBooking.id)}),
        ]),
    });
    const withdrawChange = async () => {
        const isConfirmed = await showConfirm({title: '변경 요청을 철회할까요?', description: '지금 예약한 시간에 수업해요.', confirmLabel: '변경 요청 철회'});
        if (isConfirmed) withdrawMutation.mutate();
    };

    return (
        <div className="grid gap-[8px]">
            <button type="button" onClick={withdrawChange} disabled={withdrawMutation.isPending} className={`${bookingSecondaryButtonClassName} disabled:cursor-default`}>변경 요청 철회</button>
            {ptBooking.is_cancelable === 1 ? (
                <Link href={`/pt/requests/${ptBooking.id}/cancel`} className={bookingSecondaryButtonClassName}>수업 예약 취소</Link>
            ) : (
                <button type="button" disabled className={bookingDisabledButtonClassName}>수업 예약 취소</button>
            )}
        </div>
    );
}

function PtBookingDetailActions({ptBooking, viewKind}) {
    const {cancel: cancelPending, isCanceling} = useCancelPendingBooking(ptBooking.id, getRefundNotice(ptBooking));

    const requestsLink = <Link href="/pt/requests" className={bookingPrimaryButtonClassName}>신청 내역</Link>;

    // 예약 시각이 지난 대기 신청도 신청을 취소할 수 있다 (결제한 신청은 취소하면 환불된다)
    if (viewKind === 'pending' || viewKind === 'start_passed') {
        return (
            <>
                {viewKind === 'pending' && <button type="button" onClick={cancelPending} disabled={isCanceling} className={`${bookingSecondaryButtonClassName} disabled:cursor-default`}>신청 철회</button>}
                {requestsLink}
            </>
        );
    }

    if (viewKind === 'change_approved') {
        return (
            <>
                <InquiryButton trainerId={ptBooking.trainer_id}/>
                <Link href={`/pt/requests/${ptBooking.id}?view=manage`} className={bookingPrimaryButtonClassName}>예약 관리</Link>
            </>
        );
    }

    if (viewKind === 'confirmed' && isChangeRequestPending(ptBooking)) {
        return (
            <>
                <InquiryButton trainerId={ptBooking.trainer_id}/>
                {requestsLink}
            </>
        );
    }

    // 마감이 지나 앱에서 할 수 있는 것이 없으면 센터에 문의하게 한다 (Figma 1876:52408)
    if (viewKind === 'confirmed' && ptBooking.is_cancel_deadline_passed === 1 && ptBooking.is_cancelable !== 1 && ptBooking.is_reschedulable !== 1) {
        return (
            <>
                <Link href="/pt/requests" className={bookingSecondaryButtonClassName}>신청 내역</Link>
                <Link href="/mypage/inquiry" className={bookingPrimaryButtonClassName}>센터에 문의하기</Link>
            </>
        );
    }

    if (viewKind === 'confirmed') {
        return (
            <>
                {ptBooking.is_cancelable === 1 ? (
                    <Link href={`/pt/requests/${ptBooking.id}/cancel`} className={bookingSecondaryButtonClassName}>예약 취소</Link>
                ) : (
                    <button type="button" disabled className={bookingDisabledButtonClassName}>예약 취소</button>
                )}
                {ptBooking.is_reschedulable === 1 ? (
                    <Link href={`/pt/requests/${ptBooking.id}/reschedule`} className={bookingPrimaryButtonClassName}>일정 변경</Link>
                ) : (
                    <button type="button" disabled className={bookingDisabledButtonClassName}>일정 변경</button>
                )}
            </>
        );
    }

    if (viewKind === 'rejected') {
        // 대화 화면으로 옮겨 가기 전까지 다시 누르지 않게 막아 둔다 (신청내역 반려 카드 [문의하기] 와 같다)
        return (
            <>
                <InquiryButton trainerId={ptBooking.trainer_id}/>
                <Link href={`/trainers/${ptBooking.trainer_id}/booking`} className={bookingPrimaryButtonClassName}>다시 신청</Link>
            </>
        );
    }

    if (viewKind === 'canceled') {
        return (
            <>
                <Link href="/pt/requests" className={bookingSecondaryButtonClassName}>신청 내역</Link>
                <Link href={`/trainers/${ptBooking.trainer_id}/booking`} className={bookingPrimaryButtonClassName}>다시 신청</Link>
            </>
        );
    }

    if (viewKind === 'expired') {
        return (
            <>
                <Link href="/pt/requests" className={bookingSecondaryButtonClassName}>신청 내역</Link>
                <Link href={`/trainers/${ptBooking.trainer_id}/booking`} className={bookingPrimaryButtonClassName}>다시 예약</Link>
            </>
        );
    }

    return requestsLink;
}

// 받기 전 자리. 머리줄, 상태 칩과 제목, 섹션 제목과 카드를 받은 뒤와 같은 자리, 같은 크기의 상자로 그린다
// 상태에 따라 화면 제목과 섹션 제목(신청한 수업, 예약한 수업)이 달라 글자 대신 상자로 그리고, 아래 정보 상자와 버튼 줄은 상태를 알고 나서 그린다
function PtBookingDetailSkeleton() {
    return (
        <div aria-busy="true" className={bookingBottomSpaceClassName}>
            <BookingPageHeader title={null} fallbackHref="/pt/requests"/>
            <div className={bookingContentClassName}>
                <BookingStatusIntroSkeleton/>
                <section className="flex flex-col gap-[10px]">
                    <Skeleton className="my-[4px] h-[18px] w-[90px] rounded-[4px]"/>
                    <BookingLessonCardSkeleton/>
                </section>
            </div>
        </div>
    );
}
