'use client';

import {useEffect, useId, useState} from "react";
import Link from "next/link";
import BottomSheet from "@/components/app/BottomSheet";
import EmptyNotice from "@/components/app/EmptyNotice";
import GymCard, {GymCardSkeleton, toGymCardItem} from "@/components/app/GymCard";
import {disabledPrimaryButtonClassName} from "@/components/app/commonClassNames";

const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const buttonClassName = 'flex h-[52px] min-w-0 cursor-pointer items-center justify-center rounded-[100px] border text-center whitespace-nowrap text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] outline-none focus-visible:border-[rgba(245,67,54,0.4)] disabled:cursor-default';

const selectButtonClassName = 'border-transparent bg-[var(--prot-color-brand-primary)] px-[8px] font-semibold text-[color:var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]';

const listClassName = 'flex h-[287px] flex-col gap-[var(--prot-shared-itemspacing-9-100000381469727,9.1px)] overflow-x-clip overflow-y-auto overscroll-contain pointer-fine:scrollbar-hidden';

const listNoticeClassName = 'flex h-[287px] items-center justify-center text-center';

const skeletonCardCount = 3;

function GymChangeList({centers, isCentersError, draftCenterId, onSelectCenter}) {
    if (centers === undefined) {
        if (isCentersError) return <EmptyNotice className={listNoticeClassName}>헬스장 목록을 불러오지 못했어요</EmptyNotice>;

        return (
            <ul aria-busy="true" className={listClassName}>
                {Array.from({length: skeletonCardCount}, (_, index) => (
                    <GymCardSkeleton key={index} isSelected={index === 0} variant="change"/>
                ))}
            </ul>
        );
    }

    if (centers.length === 0) return <EmptyNotice className={listNoticeClassName}>최근 이용한 헬스장이 없어요</EmptyNotice>;

    return (
        <ul className={listClassName}>
            {centers.map(center => (
                <GymCard key={center.id} gym={toGymCardItem(center)} isSelected={center.id === draftCenterId} onSelect={() => onSelectCenter(center.id)} variant="change"/>
            ))}
        </ul>
    );
}

export default function GymChangeSheet({isOpen, onClose, centers, isCentersError = false, selectedCenterId, onSelect, isSelectPending = false, findOtherHref}) {
    const [draftCenterId, setDraftCenterId] = useState(selectedCenterId);
    const [hasOpened, setHasOpened] = useState(false);
    const titleId = useId();
    const hasCenters = centers !== undefined && centers.length > 0;
    const isSelectDisabled = !hasCenters || isSelectPending;

    const blockFindOtherWhileSelecting = (event) => {
        if (isSelectPending) event.preventDefault();
    };

    useEffect(() => {
        if (!isOpen) return;

        setDraftCenterId(selectedCenterId);
        setHasOpened(true);
    }, [isOpen, selectedCenterId]);

    const closeUnlessSelecting = () => {
        if (!isSelectPending) onClose();
    };

    return (
        <BottomSheet
            isOpen={isOpen}
            onClose={closeUnlessSelecting}
            dimClassName="bg-[rgba(0,0,0,0.45)]"
            labelledBy={titleId}
            panelClassName="h-[calc(487px+env(safe-area-inset-bottom))] overflow-clip rounded-tl-[24px] rounded-tr-[24px] bg-[var(--prot-color-supporting-fcfcfc)] shadow-[0px_-8px_30px_0px_rgba(23,23,23,0.15)] dark:bg-[var(--prot-dark-background-main)] dark:shadow-none"
        >
            <span className="absolute top-[10.21px] left-1/2 h-[4px] w-[38px] -translate-x-1/2 rounded-[var(--prot-shared-cornerradius-4,4px)] bg-[var(--prot-color-supporting-0f172a-alpha-13)] dark:bg-[var(--prot-dark-text-primary)]"/>

            <div className="flex items-center justify-between gap-[12px] px-[20px] pt-[43.21px]">
                <h2 id={titleId} className={`font-extrabold whitespace-nowrap text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] ${primaryTextClassName}`}>최근 이용 헬스장</h2>
                {findOtherHref && (
                    <Link href={findOtherHref} onClick={blockFindOtherWhileSelecting} aria-disabled={isSelectPending || undefined} tabIndex={isSelectPending ? -1 : undefined} className={`relative font-bold touch-target whitespace-nowrap text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)] ${isSelectPending ? 'cursor-default opacity-40' : ''}`}>다른 헬스장 찾기</Link>
                )}
            </div>

            <div className="mx-[20px] mt-[9.79px]">
                {hasOpened && <GymChangeList centers={centers} isCentersError={isCentersError} draftCenterId={draftCenterId} onSelectCenter={setDraftCenterId}/>}
            </div>

            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[calc(114.67px+env(safe-area-inset-bottom))] bg-linear-to-t from-[#f6f6f6] from-60% to-[rgba(246,246,246,0)] dark:bg-none dark:bg-[var(--prot-dark-background-secondary)]"/>

            <div className="absolute inset-x-[20px] bottom-[calc(24px+env(safe-area-inset-bottom))] grid grid-cols-[132.35fr_209.65fr] gap-[8.01px]">
                <button type="button" onClick={onClose} disabled={isSelectPending} className={`${buttonClassName} border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[9px] font-semibold ${primaryTextClassName} dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)] dark:focus-visible:border-[rgba(245,67,54,0.4)]`}>취소하기</button>
                <button type="button" onClick={() => onSelect(draftCenterId)} disabled={isSelectDisabled} className={`${buttonClassName} ${isSelectDisabled ? `border-transparent ${disabledPrimaryButtonClassName}` : selectButtonClassName}`}>선택하기</button>
            </div>
        </BottomSheet>
    );
}
