'use client';

import {useEffect, useId, useState} from "react";
import BottomSheet from "@/components/app/BottomSheet";
import Skeleton from "@/components/app/Skeleton";
import NoCenterNotice from "@/components/trainer/NoCenterNotice";
import ProfileSheetHeader from "@/components/trainer/ProfileSheetHeader";
import UsageEndedLabel from "@/components/trainer/UsageEndedLabel";
import {primaryTextClassName, secondaryTextClassName} from "@/components/trainer/trainerClassNames";
import {saveButtonClassName, sheetDimClassName, sheetPanelClassName} from "@/components/trainer/profileClassNames";

const selectedRowClassName = 'gap-[12px] border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-surface-brand-subtle-alpha-53)] px-[16px] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-surface-elevated)]';

const otherRowClassName = 'gap-[10px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[12px] dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)]';

export default function ProfileCenterSheet({centerTrainers, isLoading, selectedCenterId, isOpen, isSaving, onClose, onSave}) {
    const [draftCenterId, setDraftCenterId] = useState(selectedCenterId);
    const titleId = useId();
    const hasNoCenter = centerTrainers !== undefined && centerTrainers.length === 0;

    useEffect(() => {
        if (isOpen) setDraftCenterId(selectedCenterId);
    }, [isOpen, selectedCenterId]);

    return (
        <BottomSheet isOpen={isOpen} onClose={onClose} dimClassName={sheetDimClassName} labelledBy={titleId} panelClassName={sheetPanelClassName}>
            <ProfileSheetHeader title="소속 센터" titleId={titleId} description="현재 활동 중인 센터를 선택하세요." onClose={onClose}/>

            <div role={hasNoCenter ? undefined : 'radiogroup'} aria-labelledby={hasNoCenter ? undefined : titleId} className="mx-[22px] mt-[18.79px] flex h-[182.857px] flex-col gap-[9.992px] overflow-y-auto overscroll-contain">
                {isLoading && [1, 2].map(rowKey => <Skeleton key={rowKey} className="h-[54.288px] flex-none rounded-[16.568px]"/>)}
                {hasNoCenter && <NoCenterNotice isCentered/>}
                {centerTrainers !== undefined && centerTrainers.map(centerTrainer => centerTrainer.center).map(center => {
                    const isSelected = center.id === draftCenterId;
                    const isUnusable = center.is_usable === 0;

                    return (
                        <button key={center.id} type="button" role="radio" aria-checked={isSelected} disabled={isUnusable} onClick={() => setDraftCenterId(center.id)} className={`flex h-[54.288px] w-full flex-none cursor-pointer items-center rounded-[19.329px] border-[1.381px] text-left disabled:cursor-default ${isSelected ? selectedRowClassName : otherRowClassName}`}>
                            {isSelected ? (
                                <>
                                    <span className="relative size-[21.994px] flex-none rounded-[11.004px] border-[1.381px] border-[var(--prot-color-brand-primary)] dark:border-[var(--prot-dark-brand-primary)]">
                                        <span className="absolute top-1/2 left-1/2 size-[11.004px] -translate-x-1/2 -translate-y-1/2 rounded-[5.509px] bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]"/>
                                    </span>
                                    <span className={`min-w-0 truncate font-semibold text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] ${primaryTextClassName}`}>{center.name}</span>
                                </>
                            ) : (
                                <>
                                    <span className="size-[16px] flex-none rounded-[100px] border border-[#8a8a8a] dark:border-[#777]"/>
                                    <span className={`min-w-0 flex-1 truncate font-semibold text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] ${secondaryTextClassName}`}>{center.name}</span>
                                    {isUnusable && <UsageEndedLabel/>}
                                </>
                            )}
                        </button>
                    );
                })}
            </div>

            <div className="px-[22px] pt-[16px] pb-[21.99px]">
                <button type="button" onClick={() => onSave(draftCenterId)} disabled={draftCenterId === null || isSaving} className={`w-full disabled:cursor-default disabled:opacity-40 ${saveButtonClassName}`}>저장하기</button>
            </div>
        </BottomSheet>
    );
}
