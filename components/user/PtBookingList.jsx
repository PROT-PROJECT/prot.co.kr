'use client';

import Link from "next/link";
import {useInfiniteQuery, useQuery} from "@tanstack/react-query";
import ThemeImg from "@/components/ThemeImg";
import InfinitePagination from "@/components/InfinitePagination";
import UserEmptyState from "@/components/user/UserEmptyState";
import Skeleton from "@/components/app/Skeleton";
import {getPtBookingView, getRefundNotice, isChangeRequestPending} from "@/components/user/BookingDetailParts";
import useCancelPendingBooking from "@/hooks/useCancelPendingBooking";
import useOpenUserConversation from "@/hooks/useOpenUserConversation";
import useTrainerQuery from "@/hooks/useTrainerQuery";
import {BACKGROUND_REQUEST_CONFIG} from "@/lib/util/constants";
import ptBookingsApi from "@/lib/api/ptBookingsApi";
import consultationsApi from "@/lib/api/consultationsApi";
import {isVisitPassed} from "@/components/user/ConsultationDetail";
import {ConsultationPurposeCounselLabel} from "@/enums/types";
import {FormatPtBookingStatus, PtBookingStatus} from "@/enums/statuses";
import {formatMonthDayWeekday, formatTime, getNextPageParam, getTotal} from "@/lib/util/utils";

// 회원앱 신청내역 카드 목록 (GET /api/pt-bookings, 무한스크롤). 지금 센터 명부 행의 모든 상태 PT 예약 신청이 최근에 신청한 것부터 나온다 (정해야할것 07-15)
// 상담 신청(GET /api/consultations)도 신청한 시각 순서로 섞는다 (Figma '신청 내역 / PT 상담'). 상담에는 트레이너가 없어 카드 이름은 헬스장이다
// 카드: 상품 뱃지는 product_name, 이름은 trainer.name, 일시는 scheduled_started_at, 상태 뱃지는 예약 상세와 같이 status, lesson_status, is_start_passed 로 고른다 (getPtBookingView)
// 아래 버튼: 변경하기는 is_reschedulable, 취소하기는 is_cancelable 이 1 일 때 그리고(서버가 정한다, 사용자 지시 11-21 정해야할것 정책-3), 승인은 일정보기(예약 관리), 반려는 문의하기(그 트레이너와의 대화)를 더한다
// 승인 카드 취소하기는 Figma 수정본의 예약 취소 화면(취소 확인 997:20442)으로 가고, 대기 카드 취소하기는 확인 모달 뒤 바로 취소한다
// 변경하기, 취소하기는 Figma 카드에 없는 버튼이라 대기 카드 취소하기 글자 모양을 같이 쓴다
// 신청이 없으면 안내 아래에 트레이너 찾기(/trainers) 링크를 둔다 (Figma 에 없음, 사용자 지시 12-11)
// Figma 첫 카드(Schedule 44)는 PT 무료 체험 상품이라 상품 뱃지(Kind=Badge 4) 글자 앞에 아이콘이 있고 아래 글자가 2px 왼쪽에 있다.
// 신청내역 응답(PtBookingResource)에 상품 종류가 없어 무료 체험인지 알 수 없어서 나머지 두 카드(Schedule 45) 모양으로 통일한다
// 상태 뱃지(승인, 대기, 반려)와 아래 버튼 글자는 상태마다 Figma 색이 달라서 상태마다 클래스로 둔다

const ptBookingsQueryKey = ['pt-bookings'];

// PROT / Card / Patterns (Schedule 45). 다크 시안은 카드 위쪽 안에 흰 5% 1px 선(inset 그림자)이 있다
const cardClassName = 'pt-[15.605px] pb-[11.47px] rounded-[var(--prot-shared-cornerradius-17-338899612426758,17.339px)] border-[0.963px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] drop-shadow-[0px_0.963px_0.963px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)]';

const listClassName = 'mt-[21.859px] flex flex-col gap-[14.005px] pr-[20.009px] pl-[19.996px]';

const badgeRowClassName = 'flex items-start justify-between gap-[8px] pr-[15.594px] pl-[12.041px]';

// 상품 이름은 API 값이라 뱃지 폭을 고정하지 않는다. Figma 수정본 뱃지(PROT / Badge Kind=Secondary, Size=Small)는 글자가 Label small SemiBold(12px)이고 글자 양옆이 테두리 포함 8px 다
const productClassName = 'flex h-[32px] min-w-0 items-center rounded-[7.706px] border-[0.963px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-canvas)] px-[7.037px] font-semibold whitespace-nowrap text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const statusClassName = 'mt-[2.601px] flex-none rounded-[var(--prot-shared-cornerradius-7-706177234649658,7.706px)] px-[7.239px] py-[1.476px] font-bold whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)]';

const trainerRowClassName = 'mt-[5.149px] px-[15.617px]';

const trainerNameClassName = 'truncate font-extrabold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const scheduleRowClassName = 'mt-[4.001px] flex items-start px-[15.617px] font-normal text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const actionRowClassName = 'mt-[12.565px] flex justify-end gap-[16px] border-t-[0.55px] border-[var(--prot-color-supporting-0f172a-alpha-7)] pt-[10.159px] pr-[15.034px] dark:border-[var(--prot-dark-border-default)]';

const actionClassName = 'relative cursor-pointer whitespace-nowrap before:absolute before:-inset-x-[8px] before:-inset-y-[10px] text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)]';

// 상태 뱃지 색
// 취소(CANCELED) 뱃지는 Figma 에 없어(11-21 확인, 신청내역 1:6796) 회색 바탕에 보조 글자색 '취소' 뱃지로 그린다. 이대로 정했다 (사용자 지시 12-01, 확정된 것 연동-14 일부)
const statusColorClassNames = {
    [PtBookingStatus.ACCEPTED]: 'bg-[var(--prot-color-supporting-e4f6ec)] text-[color:var(--prot-color-supporting-18a957)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-feedback-success)]',
    [PtBookingStatus.PENDING]: 'bg-[var(--prot-color-supporting-fbf0da)] text-[color:var(--prot-color-supporting-e0930b)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]',
    [PtBookingStatus.REJECTED]: 'bg-[var(--prot-color-supporting-f8e1dd)] text-[color:var(--prot-color-supporting-c0271c)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]',
    [PtBookingStatus.CANCELED]: 'bg-[var(--prot-color-surface-canvas)] text-[color:var(--prot-light-text-tertiary)] dark:bg-[var(--prot-dark-background-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]',
};

// 상태 뱃지 글자와 색. 예약 상세가 그리는 모습(getPtBookingView 의 kind)마다 고른다
// 글자는 예약 상세 상태 칩 글자(chip.label)를 쓰고, Figma 신청내역 카드에 있는 대기, 승인만 카드 글자로 바꾼다 ('승인 대기', '예약 확정' 대신)
// 승인된 신청도 수업이 취소되거나 진행, 완료될 수 있어 예약 상세 상태 칩처럼 수업 상태로 나눈다. 트레이너앱 처리 내역(getTrainerBookingStatusLabel)과 같이 수업 중, 수업 완료는 승인 색, 수업 취소는 취소 색이다
// 트레이너가 응답하지 않은 채 예약 시각이 지난 대기 신청(미승인)은 Figma 에 없는 뱃지라 취소 뱃지 색을 쓴다 (정해야할것 회원-17)
const statusBadgeLabels = {
    pending: FormatPtBookingStatus[PtBookingStatus.PENDING],
    confirmed: FormatPtBookingStatus[PtBookingStatus.ACCEPTED],
    rejected: FormatPtBookingStatus[PtBookingStatus.REJECTED],
    canceled: FormatPtBookingStatus[PtBookingStatus.CANCELED],
};
const statusBadgeColorStatuses = {
    start_passed: PtBookingStatus.CANCELED,
    expired: PtBookingStatus.CANCELED,
    pending: PtBookingStatus.PENDING,
    rejected: PtBookingStatus.REJECTED,
    canceled: PtBookingStatus.CANCELED,
    lesson_canceled: PtBookingStatus.CANCELED,
    in_progress: PtBookingStatus.ACCEPTED,
    completed: PtBookingStatus.ACCEPTED,
    confirmed: PtBookingStatus.ACCEPTED,
};

// 아래 버튼 글자색. 승인 일정보기, 대기 취소하기(변경하기도 같다), 반려 문의하기 (Figma 신청내역 카드)
const acceptedActionClassName = `font-semibold text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)] ${actionClassName}`;
const pendingActionClassName = `font-medium text-[color:var(--prot-light-text-secondary)] disabled:cursor-default dark:text-[color:var(--prot-dark-text-secondary)] ${actionClassName}`;
const rejectedActionClassName = `font-semibold text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)] ${actionClassName}`;

// 첫 화면에 보이는 카드 수 (Figma 카드 3장)
const SKELETON_CARD_COUNT = 3;

// 시계 아이콘은 15px 상자 안에 원과 바늘 두 그림을 Figma 자리대로 겹쳐 둔다
function ClockIcon() {
    return (
        <span className="relative mt-[2.781px] size-[14.998px] flex-none">
            <ThemeImg className="absolute top-[1.562px] left-[1.562px]" src="/images/user-pt/icon_request_clock_circle.svg" darkSrc="/images/user-pt/icon_request_clock_circle_dark.svg" width={11.8735} height={11.8735} alt=""/>
            <ThemeImg className="absolute top-[3.749px] left-[6.873px]" src="/images/user-pt/icon_request_clock_hand.svg" darkSrc="/images/user-pt/icon_request_clock_hand_dark.svg" width={3.31218} height={5.74938} alt=""/>
        </span>
    );
}

export default function PtBookingList() {
    // 트레이너의 승인, 반려와 시간이 지나 바뀌는 변경, 취소 버튼 판정을 그리므로 예약 상세처럼 들어올 때마다 다시 받는다
    const {data, isLoading, isError, hasNextPage, isFetchingNextPage, fetchNextPage} = useInfiniteQuery({
        queryKey: ptBookingsQueryKey,
        queryFn: ({pageParam}) => ptBookingsApi.index({page: pageParam}).then(res => res.data),
        initialPageParam: 1,
        getNextPageParam,
        staleTime: 0,
    });

    // 회원의 상담은 몇 건 안 돼 한 번에 받는다
    const consultationsQuery = useQuery({
        queryKey: ['consultations'],
        queryFn: () => consultationsApi.index({per_page: 50}).then(res => res.data.data),
        staleTime: 0,
    });

    if (isLoading || consultationsQuery.isLoading) return <PtBookingListSkeleton/>;

    // 실패 문구는 axiosInstance 가 알림으로 띄운다. 선택한 헬스장이 없다는 거절은 CenterGuard 가 내 정보를 다시 받은 뒤 띄우거나 센터 선택으로 보낸다. 다시 받기만 실패했으면 받아 둔 목록으로 계속 그린다
    if (isError && data === undefined) return null;

    const consultations = consultationsQuery.data ?? [];

    if (getTotal(data) === 0 && consultations.length === 0) {
        return <UserEmptyState className="mt-[150px]" title="신청한 내역이 없어요" description={'PT나 상담을 신청하면\n여기에서 접수 상태를 확인할 수 있어요.'} secondaryLabel="상담 신청" secondaryHref="/pt/consult" actionLabel="PT 신청" href="/trainers"/>;
    }

    return (
        <>
            <ul className={listClassName}>
                {mergeRequests(data.pages.flatMap(page => page.data), consultations, hasNextPage).map(({ptBooking, consultation}) => (
                    ptBooking
                        ? <PtBookingCard key={ptBooking.id} ptBooking={ptBooking}/>
                        : <ConsultationCard key={`consultation-${consultation.id}`} consultation={consultation}/>
                ))}
            </ul>
            <InfinitePagination hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage}/>
        </>
    );
}

// 신청한 시각이 최근인 것부터. 아직 안 받은 PT 예약이 남아 있으면 그보다 오래된 상담은 다음 쪽을 받은 뒤에 넣는다
const mergeRequests = (ptBookings, consultations, hasNextPage) => {
    const oldestAt = hasNextPage ? ptBookings.at(-1)?.created_at : '';

    return [
        ...ptBookings.map(ptBooking => ({createdAt: ptBooking.created_at, ptBooking})),
        ...consultations.filter(consultation => consultation.created_at >= oldestAt).map(consultation => ({createdAt: consultation.created_at, consultation})),
    ].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
};

const consultationStatusLabels = {PENDING: '대기', ACCEPTED: '승인', REJECTED: '반려', CANCELED: '취소'};
const consultationActionClassNames = {PENDING: pendingActionClassName, ACCEPTED: acceptedActionClassName, REJECTED: rejectedActionClassName, CANCELED: pendingActionClassName};

function ConsultationCard({consultation}) {
    const isPending = consultation.status === PtBookingStatus.PENDING;
    const isPassed = isVisitPassed(consultation);

    return (
        <li className={cardClassName}>
            <div className={badgeRowClassName}>
                <span className={productClassName}>{ConsultationPurposeCounselLabel[consultation.purpose]}</span>
                <span className={`${statusClassName} ${statusColorClassNames[isPassed ? PtBookingStatus.CANCELED : consultation.status]}`}>{isPassed ? '미승인' : consultationStatusLabels[consultation.status]}</span>
            </div>
            <h2 className={`${trainerRowClassName} ${trainerNameClassName}`}>{consultation.center.name}</h2>
            <div className={scheduleRowClassName}>
                <ClockIcon/>
                <span className="ml-[6px] min-w-0 truncate">{`${formatMonthDayWeekday(consultation.visited_at)} ${formatTime(consultation.visited_at)}`}</span>
            </div>
            <div className={actionRowClassName}>
                <Link href={`/pt/consult/${consultation.id}`} className={consultationActionClassNames[consultation.status]}>{isPending ? '상세보기' : '결과보기'}</Link>
            </div>
        </li>
    );
}

// 아래 버튼 줄을 그리지 않는 취소 카드 (getPtBookingView 의 kind). 회원이 취소한 신청과 승인 뒤 수업이 취소된 신청이다
const canceledViewKinds = ['canceled', 'lesson_canceled'];
// 예약 시간이 지난 미승인 카드도 취소할 것이 없어 버튼 줄을 그리지 않는다
const noActionViewKinds = [...canceledViewKinds, 'start_passed', 'expired'];

// ptBooking: 신청 한 건
function PtBookingCard({ptBooking}) {
    const bookingView = getPtBookingView(ptBooking);
    // 승인을 기다리는 변경·취소 요청이 있으면 목록에서도 알린다
    const statusLabel = isChangeRequestPending(ptBooking)
        ? '변경 요청 대기'
        : statusBadgeLabels[bookingView.kind] ?? bookingView.chip.label;

    return (
        <li className={cardClassName}>
            <div className={badgeRowClassName}>
                <span className={productClassName}>
                    <span className="min-w-0 truncate">{ptBooking.product_name}</span>
                </span>
                <span className={`${statusClassName} ${statusColorClassNames[statusBadgeColorStatuses[bookingView.kind]]}`}>{statusLabel}</span>
            </div>
            {/* 트레이너 이름이 길면 한 줄로 말줄임한다 */}
            <h2 className={`${trainerRowClassName} ${trainerNameClassName}`}>{`${ptBooking.trainer.name} 트레이너`}</h2>
            <div className={scheduleRowClassName}>
                <ClockIcon/>
                <span className="ml-[6px] min-w-0 truncate">{`${formatMonthDayWeekday(ptBooking.scheduled_started_at)} ${formatTime(ptBooking.scheduled_started_at)}`}</span>
            </div>
            {/* 취소한 신청 카드는 Figma 에 없어(신청내역 1:6796) 아래 버튼 줄을 그리지 않는다. 이대로 정했다 (사용자 지시 12-01, 확정된 것 연동-14 일부)
                승인 뒤 수업이 취소된 카드(대표 환불, 관리자)도 같은 취소 뱃지라 승인 카드의 일정보기를 붙이지 않고 버튼 줄을 그리지 않는다 (사용자 지시 12-08) */}
            {!noActionViewKinds.includes(bookingView.kind) && (
                <div className={actionRowClassName}>
                    <PtBookingAction ptBooking={ptBooking}/>
                </div>
            )}
        </li>
    );
}

// 반려 카드에서만 트레이너를 읽는다. 담당이 아니고 지난 대화도 없으면 누를 수 없다
function RejectedInquiryButton({trainerId, isOpening, onOpen}) {
    const {data: trainer} = useTrainerQuery(trainerId, BACKGROUND_REQUEST_CONFIG);
    const isBlocked = trainer?.can_message === 0;

    return <button type="button" onClick={onOpen} disabled={isOpening || isBlocked} className={`disabled:cursor-default ${isBlocked ? 'opacity-40' : ''} ${rejectedActionClassName}`}>문의하기</button>;
}

// ptBooking: 신청 한 건
function PtBookingAction({ptBooking}) {
    // 대기 카드 취소하기는 예약 상세 [신청 취소]와 같은 확인 모달 뒤 취소다 (useCancelPendingBooking). 승인 카드는 예약 취소 화면이 늦은 취소인지(is_cancel_penalized)를 다시 받아 알린다
    const {cancel: cancelPending, isCanceling} = useCancelPendingBooking(ptBooking.id, getRefundNotice(ptBooking));

    // 반려 카드 [문의하기] 가 그 트레이너와의 대화를 연다. 대화 화면으로 옮겨 가기 전까지 다시 누르지 않게 막아 둔다
    const openConversation = useOpenUserConversation();
    const isOpeningConversation = openConversation.isPending || openConversation.isSuccess;

    if (ptBooking.status === PtBookingStatus.REJECTED) {
        // 반려 카드 [문의하기] 가 갈 화면은 Figma 에 없어(신청내역 1:6796) 반려한 그 트레이너와의 대화를 연다 (트레이너 화면 아래 메시지 버튼과 같다, 사용자 지시 12-01)
        return <RejectedInquiryButton trainerId={ptBooking.trainer_id} isOpening={isOpeningConversation} onOpen={() => openConversation.mutate(ptBooking.trainer_id)}/>;
    }

    return (
        <>
            {ptBooking.is_reschedulable === 1 && !isChangeRequestPending(ptBooking) && <Link href={`/pt/requests/${ptBooking.id}/reschedule`} className={pendingActionClassName}>변경하기</Link>}
            {ptBooking.is_cancelable === 1 && (ptBooking.status === PtBookingStatus.ACCEPTED ? (
                <Link href={`/pt/requests/${ptBooking.id}/cancel`} className={pendingActionClassName}>취소하기</Link>
            ) : (
                <button type="button" onClick={cancelPending} disabled={isCanceling} className={pendingActionClassName}>취소하기</button>
            ))}
            {/* 승인 카드 [일정보기] 는 Figma 수정본의 예약 관리(PT 예약 · 확정 및 관리 997:20176)로 간다 (사용자 지시 12-01 "예약 상세를 만들 때 그 화면으로 바꾼다", 정해야할것 연동-15) */}
            {ptBooking.status === PtBookingStatus.ACCEPTED && <Link href={`/pt/requests/${ptBooking.id}`} className={acceptedActionClassName}>일정보기</Link>}
        </>
    );
}

// 신청내역을 받기 전 자리. 카드 틀과 시계 아이콘은 그대로 두고 상품 뱃지, 상태 뱃지, 트레이너 이름, 일시, 아래 버튼 글자를 같은 크기의 상자로 그린다
function PtBookingListSkeleton() {
    return (
        <ul aria-busy="true" className={listClassName}>
            {Array.from({length: SKELETON_CARD_COUNT}, (_, index) => (
                <li key={index} className={cardClassName}>
                    <div className={badgeRowClassName}>
                        <Skeleton className="h-[32px] w-[61px] rounded-[7.706px]"/>
                        <Skeleton className="mt-[2.601px] h-[20.952px] w-[33px] flex-none rounded-[var(--prot-shared-cornerradius-7-706177234649658,7.706px)]"/>
                    </div>
                    <div className={`${trainerRowClassName} py-[4px]`}>
                        <Skeleton className="h-[16px] w-[110px] rounded-[4px]"/>
                    </div>
                    <div className={scheduleRowClassName}>
                        <ClockIcon/>
                        <div className="ml-[6px] py-[3px]">
                            <Skeleton className="h-[14px] w-[120px] rounded-[4px]"/>
                        </div>
                    </div>
                    <div className={actionRowClassName}>
                        <div className="py-[4px]">
                            <Skeleton className="h-[16px] w-[56px] rounded-[4px]"/>
                        </div>
                    </div>
                </li>
            ))}
        </ul>
    );
}
