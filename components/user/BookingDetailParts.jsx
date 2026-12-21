import BackButton from "@/components/app/BackButton";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import {bottomButtonBarClassName, disabledPrimaryButtonClassName} from "@/components/app/commonClassNames";
import {LessonStatus, PtBookingStatus} from "@/enums/statuses";
import {DELETED_PT_BOOKING_NOTICE} from "@/lib/util/constants";

export const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

export const secondaryTextClassName = 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

export const bookingContentClassName = 'mt-[14px] flex flex-col gap-[24px] px-[20px]';

export const bookingBottomSpaceClassName = 'pb-[92px]';

export const bookingInfoBoxClassName = 'rounded-[16px] border border-[var(--prot-color-border-default)] bg-[var(--prot-color-surface-default)] p-[16px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]';

const bookingButtonClassName = 'flex h-[52px] min-w-0 flex-1 items-center justify-center rounded-[100px] px-[8px] text-center font-semibold whitespace-nowrap text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)]';

export const bookingSecondaryButtonClassName = `${bookingButtonClassName} cursor-pointer border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] text-[color:var(--prot-color-text-muted-contrast)] dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]`;

export const bookingPrimaryButtonClassName = `${bookingButtonClassName} cursor-pointer bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]`;

export const bookingDisabledButtonClassName = `${disabledPrimaryButtonClassName} h-[52px] min-w-0 flex-1 text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)]`;

const statusChipClassNames = {
    neutral: 'border border-[var(--prot-color-border-default)] bg-[var(--prot-color-surface-default)] text-[color:var(--prot-color-text-primary)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]',
    brand: 'bg-[var(--prot-color-surface-brand-subtle)] text-[color:var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-tint)] dark:text-[color:var(--prot-dark-brand-primary)]',
};

export const getPtBookingView = (ptBooking) => {
    const trainerName = `${ptBooking.trainer.name} 트레이너`;

    if (ptBooking.status === PtBookingStatus.PENDING && ptBooking.is_start_passed === 1) {
        return {kind: 'start_passed', pageTitle: '예약 상세', chip: {label: '미승인', tone: 'neutral'}, title: '예약 시간이 지났어요', description: `${trainerName}가 예약 시간까지 승인하지 않았어요.`, sectionTitle: '신청한 수업'};
    }
    if (ptBooking.status === PtBookingStatus.PENDING) {
        return {kind: 'pending', pageTitle: '예약 상세', chip: {label: '승인 대기', tone: 'neutral'}, title: '예약을 신청했어요', description: `${trainerName}가 수업 일정을 확인하고 있어요.`, sectionTitle: '신청한 수업'};
    }
    if (ptBooking.status === PtBookingStatus.REJECTED) {
        return {kind: 'rejected', pageTitle: '예약 상세', chip: {label: '반려', tone: 'neutral'}, title: '예약이 반려됐어요', description: `${trainerName}에게 메시지로 다른 일정을 문의해보세요.`, sectionTitle: '신청한 수업'};
    }
    if (ptBooking.status === PtBookingStatus.CANCELED) {
        return {kind: 'canceled', pageTitle: '예약 상세', chip: {label: '취소', tone: 'neutral'}, title: '예약을 취소했어요', description: null, sectionTitle: '신청한 수업'};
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

    return {kind: 'confirmed', pageTitle: '예약 관리', chip: {label: '예약 확정', tone: 'brand'}, title: '수업 일정이 확정됐어요', description: '예약한 수업의 일정과 변경/취소 조건을 확인하세요.', sectionTitle: '예약한 수업'};
};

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

export function DeletedBookingNotice() {
    return (
        <main className={bookingContentClassName}>
            <EmptyNotice>{DELETED_PT_BOOKING_NOTICE}</EmptyNotice>
        </main>
    );
}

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

export function BookingSection({title, children}) {
    return (
        <section className="flex flex-col gap-[10px]">
            <h3 className={`font-semibold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`}>{title}</h3>
            {children}
        </section>
    );
}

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

export function BookingBottomBar({children}) {
    return <div className={bottomButtonBarClassName}>{children}</div>;
}
