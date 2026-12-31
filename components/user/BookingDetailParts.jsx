import BackButton from "@/components/app/BackButton";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import {bottomButtonBarClassName, disabledPrimaryButtonClassName} from "@/components/app/commonClassNames";
import {LessonStatus, PtBookingStatus} from "@/enums/statuses";
import {DELETED_PT_BOOKING_NOTICE} from "@/lib/util/constants";
import {formatMonthDayTime, formatWon} from "@/lib/util/utils";

// 회원앱 PT 예약 화면들이 같이 쓰는 머리줄, 상태 칩과 제목, 섹션 제목, 정보 상자, 아래 버튼 줄
// Figma PT 예약 · 승인 대기(997:20072), 확정 및 관리(997:20176), 일정 변경(997:20280), 취소 확인(997:20442). 다크는 997:20124, 997:20228, 997:20361, 997:20489
// 좌표는 상태바(47px) 아래 본문 컨테이너(y 47) 기준이다. 머리줄 아래 14px(Figma y 109)에서 본문이 시작하고, 묶음 사이는 24px 이다
// 테두리가 있는 칩과 상자는 Figma 가 테두리를 크기에 넣어서(strokesIncludedInLayout) 테두리 안쪽에 Figma 여백을 둔다

export const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

export const secondaryTextClassName = 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

// 본문 묶음. 머리줄 아래 14px, 묶음 사이 24px
export const bookingContentClassName = 'mt-[14px] flex flex-col gap-[24px] px-[20px]';

// 아래 버튼 줄(위 12px + 버튼 52px + 아래 28px) 뒤로 본문 끝이 가리지 않게 비우는 높이. 아래 안전 영역은 AppFrame 이 더 비운다
export const bookingBottomSpaceClassName = 'pb-[92px]';

// 정보 상자 (흰 바탕, 1px 테두리, 안쪽 16px, 모서리 16px)
export const bookingInfoBoxClassName = 'rounded-[16px] border border-[var(--prot-color-border-default)] bg-[var(--prot-color-surface-default)] p-[16px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]';

// 아래 버튼 (PROT / Button, Size=Medium 을 높이 52px 로 쓴다). 두 버튼이 같은 폭으로 나눈다
const bookingButtonClassName = 'flex h-[52px] min-w-0 flex-1 items-center justify-center rounded-[100px] px-[8px] text-center font-semibold whitespace-nowrap text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)]';

export const bookingSecondaryButtonClassName = `${bookingButtonClassName} cursor-pointer border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] text-[color:var(--prot-color-text-muted-contrast)] dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]`;

export const bookingPrimaryButtonClassName = `${bookingButtonClassName} cursor-pointer bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]`;

// 누를 수 없는 버튼. Figma 에 이 화면들의 비활성 모습이 없어 주 버튼의 비활성(PROT / Button, State=Disabled) 모양을 두 버튼에 쓴다
export const bookingDisabledButtonClassName = `${disabledPrimaryButtonClassName} h-[52px] min-w-0 flex-1 text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)]`;

// 상태 칩. 승인 대기는 흰 바탕에 1px 테두리(높이 28px), 예약 확정은 brand subtle 바탕(높이 26px)이다
const statusChipClassNames = {
    neutral: 'border border-[var(--prot-color-border-default)] bg-[var(--prot-color-surface-default)] text-[color:var(--prot-color-text-primary)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]',
    brand: 'bg-[var(--prot-color-surface-brand-subtle)] text-[color:var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-tint)] dark:text-[color:var(--prot-dark-brand-primary)]',
};

// 트레이너 승인을 기다리는 시간 변경 요청이 있는지. 승인 흐름이 없는 서버는 change_request 를 내려주지 않는다
export const isChangeRequestPending = (ptBooking) => ptBooking.change_request?.status === 'PENDING';

const changeRequestResults = {
    REJECTED: '이 거절됐어요. 원래 시간에 수업해요.',
    WITHDRAWN: '을 철회했어요. 원래 시간에 수업해요.',
    EXPIRED: '은 승인 기한이 지나 끝났어요. 원래 시간에 수업해요.',
};

// 가장 최근 시간 변경 요청의 안내. 승인된 요청은 예약에 반영되어 안내가 없다
export const getChangeRequestNotice = (ptBooking) => {
    const request = ptBooking.change_request;
    if (!request) return null;

    const label = `시간 변경(${formatMonthDayTime(request.requested_started_at)}) 요청`;
    if (request.status === 'PENDING') return `${label}을 보냈어요. 트레이너가 승인하기 전까지는 지금 예약이 유지돼요.`;
    if (!changeRequestResults[request.status]) return null;

    return `${label}${changeRequestResults[request.status]}${request.reject_reason ? ` 사유: ${request.reject_reason}` : ''}`;
};

/*
 * PT 예약 한 건을 어떤 모습으로 그릴지 (예약 상세, 예약 관리, 예약 취소 화면). 화면 제목, 상태 칩, 큰 제목과 설명, 카드 섹션 제목과 모습(kind)
 *   pending: 승인 대기 (Figma 997:20072), confirmed: 확정이고 수업 전 (997:20176)
 *   승인된 신청도 대표 환불, 관리자 처리로 수업이 취소되거나 수업이 진행, 완료될 수 있어 수업 상태(lesson_status)로 나눈다
 *   lesson_canceled, in_progress, completed 는 Figma 에 없어 예약 상세 모양에 칩과 제목만 바꾼다 (정해야할것 회원-17)
 *   start_passed: 트레이너가 응답하지 않은 채 예약 시각이 지난 대기 신청(is_start_passed). 트레이너가 더 수락할 수 없어 승인 대기 대신 미승인으로 그린다.
 *     Figma 에 없는 상태라 같은 방식으로 칩과 제목만 바꾸고, 신청은 취소할 수 있다 (정해야할것 회원-17)
 */
// 앱에서 결제한 신청의 환불 안내. payment 는 새 서버만 준다 (없으면 null)
// 대기 중이면 취소하면 돌려준다는 안내, 반려·마감·취소면 환불을 처리한 뒤에만 말한다. 수업이 남아 있는 승인 예약에는 넣지 않는다
export const getRefundNotice = (ptBooking) => {
    const payment = ptBooking.payment;

    if (!payment) return null;
    if (ptBooking.status === PtBookingStatus.PENDING) return payment.status === 'PAID' ? '승인 전에 신청을 취소하면 결제한 금액 전액이 환불돼요.' : null;
    // 승인 뒤 대표 환불 등으로 수업이 취소된 예약도 환불 금액을 알린다
    if (payment.status !== 'REFUNDED' || (ptBooking.status === PtBookingStatus.ACCEPTED && ptBooking.lesson_status !== LessonStatus.CANCELED)) return null;

    return payment.refund_amount === payment.amount ? '결제한 금액 전액을 환불 처리했어요.' : `결제한 금액 중 ${formatWon(payment.refund_amount ?? 0)}을 환불 처리했어요.`;
};

export const getPtBookingView = (ptBooking) => {
    const trainerName = `${ptBooking.trainer.name} 트레이너`;

    if (ptBooking.status === PtBookingStatus.PENDING && ptBooking.is_start_passed === 1) {
        return {kind: 'start_passed', pageTitle: '예약 상세', chip: {label: '미승인', tone: 'neutral'}, title: '예약 시간이 지났어요', description: `${trainerName}가 예약 시간까지 승인하지 않았어요.`, sectionTitle: '신청한 수업'};
    }
    if (ptBooking.status === PtBookingStatus.PENDING) {
        return {kind: 'pending', pageTitle: '예약 상세', chip: {label: '승인 대기', tone: 'neutral'}, title: '예약을 신청했어요', description: `${trainerName}가 수업 일정을 확인하고 있어요.`, sectionTitle: '신청한 수업'};
    }
    // 승인 마감(수업 30분 전)까지 답이 없어 서버가 끝낸 신청
    if (ptBooking.status === PtBookingStatus.REJECTED && ptBooking.is_expired === 1) {
        return {kind: 'expired', pageTitle: '예약 상세', chip: {label: '신청 종료', tone: 'neutral'}, title: '신청이 종료됐어요', description: '시작 30분 전까지 승인되지 않아 신청이 종료됐어요.', sectionTitle: '신청한 수업'};
    }
    if (ptBooking.status === PtBookingStatus.REJECTED) {
        return {kind: 'rejected', pageTitle: '예약 상세', chip: {label: '예약 반려', tone: 'neutral'}, title: '다른 시간으로 신청해 주세요', description: '트레이너가 이 시간에 수업을 진행하기 어려워요.', sectionTitle: '신청한 수업'};
    }
    if (ptBooking.status === PtBookingStatus.CANCELED) {
        return {kind: 'canceled', pageTitle: '예약 상세', chip: {label: '취소 완료', tone: 'neutral'}, title: '예약이 취소됐어요', description: '취소한 수업과 처리 상태를 확인해 주세요.', sectionTitle: '취소한 수업'};
    }
    if (ptBooking.lesson_status === LessonStatus.CANCELED) {
        return {kind: 'lesson_canceled', pageTitle: '예약 상세', chip: {label: '취소', tone: 'neutral'}, title: '수업이 취소됐어요', description: null, sectionTitle: '예약한 수업'};
    }
    if (ptBooking.lesson_status === LessonStatus.IN_PROGRESS) {
        return {kind: 'in_progress', pageTitle: '예약 상세', chip: {label: '수업 중', tone: 'neutral'}, title: '수업이 진행 중이에요', description: null, sectionTitle: '예약한 수업'};
    }
    if (ptBooking.lesson_status === LessonStatus.COMPLETED) {
        return {kind: 'completed', pageTitle: '예약 상세', chip: {label: '수업 완료', tone: 'neutral'}, title: '수업을 마쳤어요', description: null, sectionTitle: '예약한 수업'};
    }

    return {kind: 'confirmed', pageTitle: '예약 관리', chip: {label: '예약 확정', tone: 'brand'}, title: '수업 일정이 확정됐어요', description: '예약한 수업의 일정과 변경·취소 조건을 확인하세요.', sectionTitle: '예약한 수업'};
};

// 머리줄. 다른 예약 화면(예약 변경, 시간표)과 같은 자리다. title: 화면 제목 (받기 전 null 이면 제목 자리에 회색 상자), fallbackHref: 돌아갈 기록이 없을 때 갈 화면
export function BookingPageHeader({title, fallbackHref}) {
    return (
        <header className="grid grid-cols-[1fr_auto_1fr] items-center px-[20px] pt-[12px] pb-[14px]">
            <BackButton fallbackHref={fallbackHref}/>
            {title === null ? (
                <Skeleton className="h-[16px] w-[64px] rounded-[4px]"/>
            ) : (
                <h1 className={`relative -top-[0.67px] -my-[1px] font-semibold whitespace-nowrap text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] ${primaryTextClassName}`}>{title}</h1>
            )}
        </header>
    );
}

// 관리자가 지운 신청(404) 안내. 예약 상세와 일정 변경이 헤더 아래에 빈 목록 안내와 같은 모양으로 한 줄을 그린다 (Figma 에 없음)
export function DeletedBookingNotice() {
    return (
        <main className={bookingContentClassName}>
            <EmptyNotice>{DELETED_PT_BOOKING_NOTICE}</EmptyNotice>
        </main>
    );
}

// 상태 칩과 제목, 설명 (Figma 예약 상태 안내). 칩, 설명은 없으면 그리지 않는다 (일정 변경은 칩이 없다)
// chip: {label, tone: 'neutral' | 'brand'}, title: 큰 제목, description: 설명 (트레이너 이름이 들어가 길면 줄을 바꾼다)
export function BookingStatusIntro({chip = null, title, description = null}) {
    return (
        <section className="flex flex-col items-start gap-[10px]">
            {chip && (
                <span className={`rounded-[8px] px-[10px] py-[4px] font-semibold whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] ${statusChipClassNames[chip.tone]}`}>{chip.label}</span>
            )}
            <div className="flex w-full flex-col gap-[6px]">
                <h2 className={`font-bold wrap-anywhere text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] ${primaryTextClassName}`}>{title}</h2>
                {description && <p className={`font-normal wrap-anywhere ${bodySmallClassName} ${secondaryTextClassName}`}>{description}</p>}
            </div>
        </section>
    );
}

// 받기 전 상태 칩과 제목, 설명 자리 (승인 대기 칩 28px, 제목 32px, 설명 20px 줄)
export function BookingStatusIntroSkeleton({hasChip = true}) {
    return (
        <section aria-busy="true" className="flex flex-col items-start gap-[10px]">
            {hasChip && <Skeleton className="h-[28px] w-[70px] rounded-[8px]"/>}
            <div className="flex w-full flex-col gap-[6px]">
                <Skeleton className="my-[4px] h-[24px] w-[200px] max-w-full rounded-[6px]"/>
                <Skeleton className="my-[3px] h-[14px] w-[260px] max-w-full rounded-[4px]"/>
            </div>
        </section>
    );
}

// 섹션 제목과 내용 (신청한 수업, 예약 진행 상황 등). 제목 아래 10px
export function BookingSection({title, children}) {
    return (
        <section className="flex flex-col gap-[10px]">
            <h3 className={`font-semibold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`}>{title}</h3>
            {children}
        </section>
    );
}

// 이름과 값 줄을 담은 정보 상자 (예약 진행 상황, 예약 변경/취소 안내). 줄 사이 16px
// rows: [{key, label, value, isHighlighted}]. value 는 \n 을 줄바꿈으로 그리고, 오른쪽에 붙되 여러 줄이면 왼쪽 정렬로 쌓인다 (Figma 예약 취소 안내 두 줄)
// isHighlighted 는 brand 색 값이다 (트레이너 승인 '확인 대기')
export function BookingInfoRows({rows}) {
    return (
        <dl className={`flex flex-col gap-[16px] ${bodySmallClassName} ${bookingInfoBoxClassName}`}>
            {rows.map(row => (
                <div key={row.key} className="flex items-center justify-between gap-[12px]">
                    <dt className={`flex-none font-medium whitespace-nowrap ${secondaryTextClassName}`}>{row.label}</dt>
                    <dd className={`min-w-0 font-semibold whitespace-pre-line wrap-anywhere ${row.isHighlighted ? 'text-[color:var(--prot-color-brand-primary)] dark:text-[color:var(--prot-dark-brand-primary)]' : primaryTextClassName}`}>{row.value}</dd>
                </div>
            ))}
        </dl>
    );
}

// 아래 버튼 줄. Figma 는 화면 아래 28px 위에 높이 52px 버튼 줄을 두었다 (버튼 사이 8px, bottomButtonBarClassName)
export function BookingBottomBar({children}) {
    return <div className={bottomButtonBarClassName}>{children}</div>;
}
