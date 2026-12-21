import Skeleton from "@/components/app/Skeleton";
import {formatBookingProduct, formatBookingTimeRange, formatMonthDayWeekday, getGivenNameInitial} from "@/lib/util/utils";

const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const secondaryTextClassName = 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

const detailLabelClassName = `font-semibold text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] ${secondaryTextClassName}`;

const detailValueClassName = `-mt-[1.66px] font-bold ${bodySmallClassName} ${primaryTextClassName}`;

export default function BookingLessonCard({initial, trainerName, centerName, dateLabel, timeLabel, productName, className = ''}) {
    return (
        <div className={`rounded-[var(--prot-shared-cornerradius-16,16px)] border border-[var(--prot-color-brand-primary-alpha-13)] bg-[var(--prot-color-surface-default)] px-[15.67px] pt-[15.66px] pb-[13.67px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)] ${className}`}>
            <div className="flex items-start gap-[12px]">
                <span className="flex size-[44px] flex-none items-center justify-center rounded-[22px] bg-[var(--prot-color-brand-primary)] p-[8px] dark:bg-[var(--prot-dark-brand-primary)]">
                    <span className="text-center font-extrabold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-surface-default)] dark:text-[color:var(--prot-dark-background-main)]">{initial}</span>
                </span>
                <span className={`mt-[3.67px] flex min-w-0 flex-1 flex-col gap-[3px] ${bodySmallClassName}`}>
                    <span className={`font-extrabold wrap-anywhere ${primaryTextClassName}`}>{trainerName}</span>
                    <span className={`font-normal wrap-anywhere ${secondaryTextClassName}`}>{centerName}</span>
                </span>
            </div>
            <dl className="mt-[8.33px] grid grid-cols-2 gap-x-[10px] gap-y-[5px]">
                <div className="flex min-w-0 flex-col">
                    <dt className={detailLabelClassName}>날짜</dt>
                    <dd className={detailValueClassName}>{dateLabel}</dd>
                </div>
                <div className="flex min-w-0 flex-col">
                    <dt className={detailLabelClassName}>시간</dt>
                    <dd className={detailValueClassName}>{timeLabel}</dd>
                </div>
                <div className="flex min-w-0 flex-col">
                    <dt className={detailLabelClassName}>장소</dt>
                    <dd className={`${detailValueClassName} wrap-anywhere`}>{centerName}</dd>
                </div>
                <div className="flex min-w-0 flex-col">
                    <dt className={detailLabelClassName}>구분</dt>
                    <dd className={`${detailValueClassName} wrap-anywhere`}>{productName}</dd>
                </div>
            </dl>
        </div>
    );
}

export function PtBookingLessonCard({ptBooking, className = ''}) {
    return (
        <BookingLessonCard
            initial={getGivenNameInitial(ptBooking.trainer.name)}
            trainerName={`${ptBooking.trainer.name} 트레이너`}
            centerName={ptBooking.center.name}
            dateLabel={formatMonthDayWeekday(ptBooking.scheduled_started_at)}
            timeLabel={formatBookingTimeRange(ptBooking)}
            productName={formatBookingProduct(ptBooking)}
            className={className}
        />
    );
}

export function BookingLessonCardSkeleton({className = ''}) {
    const detailSkeleton = (
        <div className="flex flex-col">
            <Skeleton className="my-[3px] h-[12px] w-[24px] rounded-[4px]"/>
            <Skeleton className="mt-[1.34px] mb-[3px] h-[14px] w-[88px] max-w-full rounded-[4px]"/>
        </div>
    );

    return (
        <div aria-busy="true" className={`rounded-[var(--prot-shared-cornerradius-16,16px)] border border-[var(--prot-color-brand-primary-alpha-13)] bg-[var(--prot-color-surface-default)] px-[15.67px] pt-[15.66px] pb-[13.67px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] ${className}`}>
            <div className="flex items-start gap-[12px]">
                <Skeleton className="size-[44px] flex-none rounded-[22px]"/>
                <div className="mt-[3.67px] flex flex-1 flex-col gap-[3px]">
                    <Skeleton className="my-[3px] h-[14px] w-[96px] rounded-[4px]"/>
                    <Skeleton className="my-[3px] h-[14px] w-[80px] rounded-[4px]"/>
                </div>
            </div>
            <div className="mt-[8.33px] grid grid-cols-2 gap-x-[10px] gap-y-[5px]">
                {detailSkeleton}
                {detailSkeleton}
                {detailSkeleton}
                {detailSkeleton}
            </div>
        </div>
    );
}
