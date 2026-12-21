'use client';

import {useId} from "react";
import ThemeImg from "@/components/ThemeImg";
import BottomSheet from "@/components/app/BottomSheet";
import EmptyNotice from "@/components/app/EmptyNotice";
import useOpenTrainerConversation from "@/hooks/useOpenTrainerConversation";
import useTrainerBookingResponse from "@/hooks/useTrainerBookingResponse";
import {FormatPtPurpose} from "@/enums/types";
import {formatBookingProduct, formatBookingTimeRange, formatElapsedDays, formatMonthDayWeekday} from "@/lib/util/utils";
import MessageIconButton from "@/components/trainer/MessageIconButton";
import UserStatusBadge from "@/components/trainer/UserStatusBadge";
import {purposeChipClassName} from "@/components/trainer/trainerClassNames";

const panelClassName = 'flex h-[calc(693px+env(safe-area-inset-bottom))] flex-col rounded-tl-[27.678px] rounded-tr-[27.678px] bg-[var(--prot-color-surface-default)] drop-shadow-[0px_13.839px_23.065px_rgba(23,23,23,0.16)] dark:bg-[var(--prot-dark-background-main)] dark:drop-shadow-none';

const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const secondaryTextClassName = 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

const sectionTitleClassName = `font-extrabold ${bodySmallClassName} ${primaryTextClassName}`;

const actionButtonClassName = 'flex h-[52px] cursor-pointer items-center justify-center rounded-[115.327px] text-center font-semibold whitespace-nowrap text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)]';

export default function BookingRequestSheet({isOpen, onClose, booking}) {
    const titleId = useId();
    const openConversation = useOpenTrainerConversation();
    const respondMutation = useTrainerBookingResponse(booking === null ? null : booking.id, onClose);
    const isActionDisabled = respondMutation.isPending || openConversation.isPending || openConversation.isSuccess;

    const closeUnlessResponding = () => {
        if (!respondMutation.isPending) onClose();
    };

    if (booking === null) {
        return <BottomSheet isOpen={isOpen} onClose={onClose} dimClassName="bg-[rgba(0,0,0,0.45)]" labelledBy={titleId} panelClassName={panelClassName}/>;
    }

    const details = [
        {key: 'date', label: '날짜', value: formatMonthDayWeekday(booking.scheduled_started_at)},
        {key: 'time', label: '시간', value: formatBookingTimeRange(booking)},
        {key: 'product', label: '상품', value: formatBookingProduct(booking)},
        {key: 'place', label: '장소', value: booking.center.name},
    ];
    const purposes = booking.purposes ?? [];

    return (
        <BottomSheet
            isOpen={isOpen}
            onClose={closeUnlessResponding}
            dimClassName="bg-[rgba(0,0,0,0.45)]"
            labelledBy={titleId}
            panelClassName={panelClassName}
        >
            <span className="absolute top-[10px] left-1/2 h-[4.002px] w-[36.005px] -translate-x-1/2 rounded-[var(--prot-shared-cornerradius-4-613064289093018,4.613px)] bg-[var(--prot-color-supporting-edede9)] dark:bg-[var(--prot-dark-text-secondary)]"/>

            <div className="flex h-[61.15px] flex-none items-start pt-[35px] pl-[20px]">
                <h2 id={titleId} className={`font-extrabold whitespace-nowrap text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] ${primaryTextClassName}`}>예약 요청 상세</h2>
                <ThemeImg className="mt-[9.43px] ml-[3px] flex-none" src="/images/trainer-schedule/icon_clock.svg" darkSrc="/images/trainer-schedule/icon_clock_dark.svg" width={14} height={14} alt=""/>
                <span className="mt-[6.86px] ml-[4.54px] font-normal whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]">{formatElapsedDays(booking.created_at)}</span>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-[22px] pt-[17.99px]">
                <div className="rounded-[18.452px] bg-[var(--prot-color-surface-canvas)] px-[16px] py-[16px] dark:bg-[var(--prot-dark-background-secondary)]">
                    <p className={`truncate font-extrabold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] ${primaryTextClassName}`}>{booking.center_user.name}</p>
                    <div className="-mr-[6px] mt-[5px] flex items-center justify-end gap-[6px] dark:mt-[3.78px]">
                        <span className={`font-normal whitespace-nowrap ${bodySmallClassName} text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-secondary)]`}>{`${booking.round}번째`}</span>
                        <UserStatusBadge status={booking.center_user.status}/>
                    </div>
                </div>

                <dl className="mt-[19.015px] grid grid-cols-[176.99fr_167fr] gap-y-[12.71px] pl-[2.01px]">
                    {details.map(detail => (
                        <div key={detail.key} className="min-w-0">
                            <dt className={`font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>{detail.label}</dt>
                            <dd className={`mt-[0.28px] font-extrabold ${bodySmallClassName} ${primaryTextClassName}`}>{detail.value}</dd>
                        </div>
                    ))}
                </dl>

                <h3 className={`mt-[28.43px] ${sectionTitleClassName}`}>운동 목적</h3>
                {purposes.length === 0 ? (
                    <EmptyNotice className="mt-[var(--prot-shared-itemspacing-11,11px)]">없음</EmptyNotice>
                ) : (
                    <ul className="mt-[var(--prot-shared-itemspacing-11,11px)] flex flex-wrap gap-[var(--prot-shared-itemspacing-6,6px)]">
                        {purposes.map(purpose => (
                            <li key={purpose} className={purposeChipClassName}>
                                <span className="min-w-0 truncate">{FormatPtPurpose[purpose]}</span>
                            </li>
                        ))}
                    </ul>
                )}

                <h3 className={`mt-[21.43px] ${sectionTitleClassName}`}>요청 사항</h3>
                {booking.description ? (
                    <>
                        <p className={`mt-[var(--prot-shared-itemspacing-10,10px)] min-h-[82.977px] select-text rounded-[var(--prot-shared-cornerradius-16-14572525024414,16.146px)] border-[1.153px] border-[var(--prot-color-brand-primary-alpha-13)] bg-[var(--prot-color-surface-default-alpha-53)] px-[14.847px] pt-[16.977px] pb-[43.694px] font-normal ${bodySmallClassName} ${primaryTextClassName} dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:px-[16px] dark:pt-[16px] dark:pb-[44.671px] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)] whitespace-pre-line wrap-anywhere`}>{booking.description}</p>
                    </>
                ) : (
                    <EmptyNotice className="mt-[var(--prot-shared-itemspacing-10,10px)]">없음</EmptyNotice>
                )}
            </div>

            <div className="flex h-[calc(86.576px+env(safe-area-inset-bottom))] flex-none items-center gap-[8px] border-t-[0.659px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[20px] pb-[env(safe-area-inset-bottom)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]">
                <MessageIconButton onClick={() => openConversation.mutate(booking.center_user_id)} disabled={isActionDisabled}/>
                <button type="button" onClick={() => respondMutation.mutate({isAccepted: false})} disabled={isActionDisabled} className={`${actionButtonClassName} w-[110px] flex-none disabled:cursor-default border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[8px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] ${primaryTextClassName}`}>거절</button>
                <button type="button" onClick={() => respondMutation.mutate({isAccepted: true})} disabled={isActionDisabled} className={`${actionButtonClassName} min-w-0 flex-1 disabled:cursor-default bg-[var(--prot-color-brand-primary)] px-[8px] text-[color:var(--prot-color-text-inverse)] drop-shadow-[0px_6px_8px_rgba(245,67,54,0.2)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] dark:drop-shadow-none`}>예약 승인</button>
            </div>
        </BottomSheet>
    );
}
