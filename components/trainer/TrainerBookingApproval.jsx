'use client';

import {useQuery} from "@tanstack/react-query";
import EmptyNotice from "@/components/app/EmptyNotice";
import {getTrainerBookingStatusLabel} from "@/components/trainer/BookingRequestList";
import Skeleton from "@/components/app/Skeleton";
import {disabledPrimaryButtonClassName, fixedBottomClassName} from "@/components/app/commonClassNames";
import {purposeChipClassName} from "@/components/trainer/trainerClassNames";
import useTrainerBookingResponse from "@/hooks/useTrainerBookingResponse";
import trainerPtBookingsApi from "@/lib/api/trainer/trainerPtBookingsApi";
import {PtBookingStatus} from "@/enums/statuses";
import {FormatPtPurpose} from "@/enums/types";
import {DELETED_PT_BOOKING_NOTICE, SKIP_NOT_FOUND_PAGE_REQUEST_CONFIG} from "@/lib/util/constants";
import {formatBookingProduct, formatBookingTimeRange, formatMonthDay, isNotFoundError} from "@/lib/util/utils";

const getBlockedNotice = (booking) => (booking.is_start_passed === 1 ? '예약 시간이 지나 승인할 수 없어요.' : '지금 근무 센터의 신청만 승인할 수 있어요.');

const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const secondaryTextClassName = 'text-[color:var(--prot-color-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const labelClassName = 'text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)]';

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

const headingClassName = 'text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)]';

const cardClassName = 'flex flex-col gap-[16px] rounded-[18px] border border-[var(--prot-color-border-default)] bg-[var(--prot-color-surface-default)] p-[20px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-secondary)]';

const contentClassName = 'mt-[24px] flex flex-col gap-[14px] px-[20px]';

const actionButtonClassName = `flex h-[52px] items-center justify-center rounded-[115.327px] px-[8px] text-center font-semibold whitespace-nowrap ${labelClassName}`;

const rejectButtonClassName = `${actionButtonClassName} w-[120px] flex-none cursor-pointer border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] disabled:cursor-default dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] ${primaryTextClassName}`;

const acceptButtonClassName = `${actionButtonClassName} min-w-0 flex-1 cursor-pointer bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-text-inverse)] drop-shadow-[0px_6px_8px_rgba(245,67,54,0.2)] disabled:cursor-default dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] dark:drop-shadow-none`;

const disabledButtonClassName = `${disabledPrimaryButtonClassName} h-[52px] ${labelClassName}`;

export default function TrainerBookingApproval({bookingId}) {
    const {data: booking, isLoading, isError, error} = useQuery({
        queryKey: ['trainer', 'pt-bookings', 'detail', Number(bookingId)],
        queryFn: () => trainerPtBookingsApi.show(bookingId, SKIP_NOT_FOUND_PAGE_REQUEST_CONFIG).then(response => response.data.data),
        staleTime: 0,
    });
    const respondMutation = useTrainerBookingResponse(Number(bookingId));

    if (isLoading) return <TrainerBookingApprovalSkeleton/>;

    if (isError && isNotFoundError(error)) {
        return (
            <main className={contentClassName}>
                <EmptyNotice>{DELETED_PT_BOOKING_NOTICE}</EmptyNotice>
            </main>
        );
    }

    if (isError && booking === undefined) return null;

    const isPending = booking.status === PtBookingStatus.PENDING;
    const canRespond = isPending && booking.is_current_center === 1 && booking.is_start_passed === 0;
    const purposes = booking.purposes ?? [];

    return (
        <div className={isPending ? 'pb-[126px]' : 'pb-[24px]'}>
            <main className={contentClassName}>
                <section className={cardClassName}>
                    <div className="flex items-center justify-between gap-[12px]">
                        <span className="flex-none rounded-[8px] bg-[var(--prot-color-surface-brand-subtle)] px-[9px] py-[4px] font-bold whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-tint)] dark:text-[color:var(--prot-dark-brand-primary)]">{getTrainerBookingStatusLabel(booking)}</span>
                        <span className={`font-medium whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] ${secondaryTextClassName}`}>{`${formatMonthDay(booking.created_at)} 신청`}</span>
                    </div>
                    <h2 className={`font-bold wrap-anywhere ${headingClassName} ${primaryTextClassName}`}>{`${booking.center_user.name} 회원`}</h2>
                    <hr className="h-px border-0 bg-[var(--prot-color-border-default)] dark:bg-[var(--prot-dark-border-default)]"/>
                    <div className={`flex flex-col gap-[4px] font-bold ${primaryTextClassName}`}>
                        <p className={labelClassName}>{formatMonthDay(booking.scheduled_started_at)}</p>
                        <p className={headingClassName}>{formatBookingTimeRange(booking)}</p>
                    </div>
                    <dl className={`flex flex-col gap-[8px] ${bodySmallClassName}`}>
                        <div className="flex items-start justify-between gap-[12px]">
                            <dt className={`flex-none font-normal ${secondaryTextClassName}`}>상품</dt>
                            <dd className={`min-w-0 text-right font-semibold wrap-anywhere ${primaryTextClassName}`}>{formatBookingProduct(booking)}</dd>
                        </div>
                        <div className="flex items-start justify-between gap-[12px]">
                            <dt className={`flex-none font-normal ${secondaryTextClassName}`}>센터</dt>
                            <dd className={`min-w-0 text-right font-semibold wrap-anywhere ${primaryTextClassName}`}>{booking.center.name}</dd>
                        </div>
                    </dl>
                </section>

                <section className={cardClassName}>
                    <h2 className={`font-bold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`}>회원 요청</h2>
                    <div className="flex flex-col gap-[7px]">
                        <h3 className={`font-bold ${labelClassName} ${primaryTextClassName}`}>운동 목적</h3>
                        {purposes.length === 0 ? (
                            <EmptyNotice>없음</EmptyNotice>
                        ) : (
                            <ul className="flex flex-wrap gap-[6px]">
                                {purposes.map(purpose => (
                                    <li key={purpose} className={purposeChipClassName}>
                                        <span className="min-w-0 truncate">{FormatPtPurpose[purpose]}</span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                    <div className="flex flex-col gap-[7px]">
                        <h3 className={`font-bold ${labelClassName} ${primaryTextClassName}`}>요청 사항</h3>
                        {booking.description ? (
                            <p className={`select-text font-normal whitespace-pre-line wrap-anywhere ${bodySmallClassName} ${primaryTextClassName}`}>{booking.description}</p>
                        ) : (
                            <EmptyNotice>없음</EmptyNotice>
                        )}
                    </div>
                </section>
            </main>

            {isPending && (
                <div className={`${fixedBottomClassName} flex flex-col items-center gap-[10px] border-t border-[var(--prot-color-border-default)] bg-[var(--prot-color-surface-default)] px-[20px] pt-[10px] pb-[calc(24px+env(safe-area-inset-bottom))] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-secondary)]`}>
                    <p className={`text-center font-medium text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] ${secondaryTextClassName}`}>
                        {canRespond ? '승인하면 회원의 수업 일정이 확정됩니다.' : getBlockedNotice(booking)}
                    </p>
                    {canRespond ? (
                        <div className="flex w-full gap-[8px]">
                            <button type="button" onClick={() => respondMutation.mutate({isAccepted: false})} disabled={respondMutation.isPending} className={rejectButtonClassName}>거절</button>
                            <button type="button" onClick={() => respondMutation.mutate({isAccepted: true})} disabled={respondMutation.isPending} className={acceptButtonClassName}>예약 승인</button>
                        </div>
                    ) : (
                        <div className="flex w-full gap-[8px]">
                            <button type="button" disabled className={`${disabledButtonClassName} w-[120px] flex-none`}>거절</button>
                            <button type="button" disabled className={`${disabledButtonClassName} min-w-0 flex-1`}>예약 승인</button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

function TrainerBookingApprovalSkeleton() {
    return (
        <div aria-busy="true" className="pb-[126px]">
            <div className={contentClassName}>
                <div className={cardClassName}>
                    <div className="flex items-center justify-between">
                        <Skeleton className="h-[26px] w-[60px] rounded-[8px]"/>
                        <Skeleton className="my-[3px] h-[12px] w-[64px] rounded-[4px]"/>
                    </div>
                    <Skeleton className="my-[4px] h-[24px] w-[120px] rounded-[6px]"/>
                    <hr className="h-px border-0 bg-[var(--prot-color-border-default)] dark:bg-[var(--prot-dark-border-default)]"/>
                    <div className="flex flex-col gap-[4px]">
                        <Skeleton className="my-[3px] h-[14px] w-[56px] rounded-[4px]"/>
                        <Skeleton className="my-[4px] h-[24px] w-[160px] rounded-[6px]"/>
                    </div>
                    <div className="flex flex-col gap-[8px]">
                        <Skeleton className="my-[3px] h-[14px] w-full rounded-[4px]"/>
                        <Skeleton className="my-[3px] h-[14px] w-full rounded-[4px]"/>
                    </div>
                </div>
                <div className={cardClassName}>
                    <Skeleton className="my-[4px] h-[18px] w-[72px] rounded-[4px]"/>
                    <div className="flex flex-col gap-[7px]">
                        <Skeleton className="my-[3px] h-[14px] w-[56px] rounded-[4px]"/>
                        <Skeleton className="h-[40.31px] w-[88px] rounded-[115.327px]"/>
                    </div>
                    <div className="flex flex-col gap-[7px]">
                        <Skeleton className="my-[3px] h-[14px] w-[56px] rounded-[4px]"/>
                        <Skeleton className="my-[3px] h-[14px] w-[220px] max-w-full rounded-[4px]"/>
                    </div>
                </div>
            </div>
        </div>
    );
}
