'use client';

import {useEffect, useId, useState} from "react";
import BottomSheet from "@/components/app/BottomSheet";
import SheetHandle from "@/components/app/SheetHandle";
import BookingLessonCard from "@/components/user/BookingLessonCard";
import {PT_ENTRY_NOTICE} from "@/lib/util/ptPeriod";

const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const secondaryTextClassName = 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

// Figma Button (Size=Medium, 높이 48px). 수정본은 글자가 Label SemiBold(14px)다
const buttonClassName = 'flex h-[48px] cursor-pointer items-center justify-center rounded-[100px] px-[8px] text-center font-semibold whitespace-nowrap text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)]';

export default function BookingConfirmSheet({isOpen, onClose, onConfirm, canConfirm, initial, trainerName, centerName, dateLabel, timeLabel, productName, periodNotice, agreementRows = null, allowsReschedule, cancelPolicyLabel, cancelDeadlineLabel, isCancelDeadlinePassed}) {
    const titleId = useId();
    // 결제하는 신청은 이용 조건과 취소 규정에 동의해야 넘어간다. 시트를 닫으면 다시 받는다
    const [isAgreed, setIsAgreed] = useState(false);
    useEffect(() => {
        if (!isOpen) setIsAgreed(false);
    }, [isOpen]);

    return (
        <BottomSheet
            isOpen={isOpen}
            onClose={onClose}
            dimClassName="bg-[rgba(0,0,0,0.45)]"
            labelledBy={titleId}
            panelClassName="overflow-y-auto overscroll-contain rounded-tl-[24px] rounded-tr-[24px] bg-[var(--prot-color-supporting-fcfcfc)] px-[20px] pt-[43px] pb-[calc(22px+env(safe-area-inset-bottom))] drop-shadow-[0px_-8px_15px_rgba(23,23,23,0.15)] dark:bg-[var(--prot-dark-background-main)] dark:drop-shadow-none"
        >
            <SheetHandle onClose={onClose} className="top-[0.19px]"/>

            {/* 제목과 안내 */}
            <div className="flex flex-col gap-[4px]">
                <h2 id={titleId} className={`font-extrabold text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] ${primaryTextClassName}`}>예약을 신청할까요?</h2>
                <p className={`font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>{allowsReschedule ? '예약 후 24시간 이내, 취소 마감 전 1회 변경 가능해요.' : '트레이너가 승인한 뒤에는 일정을 변경할 수 없어요.'}</p>
            </div>

            {/* 예약 요약. PROT / Card (Kind=Schedule 63), PT 예약 화면들과 같은 카드다 */}
            <BookingLessonCard initial={initial} trainerName={trainerName} centerName={centerName} dateLabel={dateLabel} timeLabel={timeLabel} productName={productName} className="mt-[18px]"/>

            {/* 취소 안내. 테두리 1px 을 뺀 Figma 안쪽 여백(12px, 14px)이다 */}
            <div className="mt-[8px] flex items-start rounded-[var(--prot-shared-cornerradius-12,12px)] border border-[var(--prot-color-status-warning-alpha-20)] bg-[var(--prot-color-status-warning-alpha-6)] px-[13px] py-[11px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]">
                <span className="mt-[3px] flex size-[18px] flex-none items-center justify-center rounded-[var(--prot-shared-cornerradius-18,18px)] bg-[var(--prot-color-status-warning)] dark:bg-[var(--prot-dark-brand-primary)]">
                    <span className="text-center font-extrabold text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-color-text-inverse)] dark:text-[color:var(--prot-dark-background-main)]">!</span>
                </span>
                <div className={`ml-[8px] min-w-0 flex-1 font-normal ${bodySmallClassName}`}>
                    {isCancelDeadlinePassed ? (
                        <p className={primaryTextClassName}>
                            취소 마감이 지난 시간이라
                            <br/>
                            <strong className="font-bold">트레이너가 승인하면 취소할 수 없어요.</strong>
                        </p>
                    ) : (
                        <p className={primaryTextClassName}>
                            <strong className="font-bold">{cancelDeadlineLabel}</strong>
                            <br/>
                            취소할 수 있고 이용 횟수는 차감되지 않아요.
                        </p>
                    )}
                    <p className={`mt-[2px] ${secondaryTextClassName}`}>헬스장 취소 기준: {cancelPolicyLabel}</p>
                </div>
            </div>

            <p className={`mt-[8px] break-keep font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>{periodNotice && <>{periodNotice}<br/></>}{PT_ENTRY_NOTICE}</p>

            {agreementRows !== null && (
                <label className={`mt-[12px] flex cursor-pointer items-start gap-[8px] font-medium ${bodySmallClassName} ${primaryTextClassName}`}>
                    <input type="checkbox" checked={isAgreed} onChange={event => setIsAgreed(event.target.checked)} className="mt-[3px] size-[16px] flex-none accent-[var(--prot-color-brand-primary)]"/>
                    <span className="min-w-0 break-keep">
                        {agreementRows.map(row => <span key={row} className={`block font-normal ${secondaryTextClassName}`}>{row}</span>)}
                        위 이용 조건과 취소 기준을 확인했고 동의해요
                    </span>
                </label>
            )}

            <div className="mt-[17px] flex gap-[8px]">
                <button type="button" onClick={onClose} className={`${buttonClassName} w-[132px] flex-none border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] text-[color:var(--prot-color-text-muted-contrast)] dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]`}>다시 선택</button>
                <button type="button" aria-haspopup="dialog" onClick={onConfirm} disabled={!canConfirm || (agreementRows !== null && !isAgreed)} className={`${buttonClassName} min-w-0 flex-1 disabled:cursor-default bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]`}>예약 신청</button>
            </div>
        </BottomSheet>
    );
}
