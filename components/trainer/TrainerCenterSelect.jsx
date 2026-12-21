'use client';

import {useCallback, useEffect, useRef, useState} from "react";
import Img from "@/components/Img";
import ThemeImg from "@/components/ThemeImg";
import Skeleton from "@/components/app/Skeleton";
import UsageEndedLabel from "@/components/trainer/UsageEndedLabel";
import useDismissOnOutside from "@/hooks/useDismissOnOutside";
import useSelectTrainerCenterMutation from "@/hooks/useSelectTrainerCenterMutation";
import useTrainerCenterStatus from "@/hooks/useTrainerCenterStatus";
import useTrainerCenterTrainersQuery from "@/hooks/useTrainerCenterTrainersQuery";

const centerNameClassName = 'font-bold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const labelClassName = 'text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)]';

const centerItemClassName = `flex h-[41px] w-full cursor-pointer items-center justify-between gap-[8px] rounded-[10px] pr-[18px] pl-[12px] text-left disabled:cursor-default ${labelClassName} text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]`;

const selectedCenterItemClassName = 'bg-[var(--prot-color-surface-brand-subtle)] dark:bg-[var(--prot-dark-surface-selected)]';

function ProtLogo() {
    return <Img className="flex-none" src="/images/user-home/logo_prot.svg" width={24} height={24} alt=""/>;
}

function CenterMenu({currentCenter, onClose}) {
    const {data: centerTrainers, isLoading} = useTrainerCenterTrainersQuery();
    const selectCenterMutation = useSelectTrainerCenterMutation({onSelected: onClose});
    const workingCenters = centerTrainers === undefined ? [] : centerTrainers.map(centerTrainer => centerTrainer.center);
    const centers = workingCenters.some(center => center.id === currentCenter.id) ? workingCenters : [currentCenter, ...workingCenters];

    const selectCenter = (center) => {
        if (center.id === currentCenter.id) {
            onClose();
            return;
        }
        selectCenterMutation.mutate(center.id);
    };

    return (
        <div role="menu" aria-label="근무 센터 선택" aria-busy={isLoading || undefined} className="absolute top-[calc(100%+8px)] left-0 flex w-max max-w-[min(320px,calc(100vw-40px))] min-w-[188px] flex-col rounded-[14px] border border-[var(--prot-color-border-default)] bg-[var(--prot-color-surface-default)] p-[4px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]">
            {centers.map(center => {
                const isCurrent = center.id === currentCenter.id;
                const isUnusable = center.is_usable === 0;

                return (
                    <button key={center.id} type="button" role="menuitemradio" aria-checked={isCurrent} disabled={selectCenterMutation.isPending || isUnusable} onClick={() => selectCenter(center)} className={`${centerItemClassName} ${isCurrent ? selectedCenterItemClassName : ''}`}>
                        <span className="flex min-w-0 items-center gap-[8px]">
                            <span className="min-w-0 truncate font-semibold">{center.name}</span>
                            {isUnusable && <UsageEndedLabel/>}
                        </span>
                        {isCurrent && <span aria-hidden="true" className="flex-none font-bold text-[color:var(--prot-color-brand-primary)] dark:text-[color:var(--prot-dark-text-primary)]">✓</span>}
                    </button>
                );
            })}
            {isLoading && (
                <div className="flex h-[41px] items-center pl-[12px]">
                    <Skeleton className="h-[14px] w-[90px] rounded-[4px]"/>
                </div>
            )}
        </div>
    );
}

export default function TrainerCenterSelect({className = ''}) {
    const {user: me, isChecked, hasCenter} = useTrainerCenterStatus();
    const [isOpen, setIsOpen] = useState(false);
    const wrapperRef = useRef(null);
    const buttonRef = useRef(null);
    const isSelectable = isChecked && hasCenter;
    const closeMenu = useCallback(() => setIsOpen(false), []);
    const closeMenuToButton = () => {
        setIsOpen(false);
        buttonRef.current.focus();
    };

    useDismissOnOutside(isOpen && isSelectable, closeMenu, wrapperRef, buttonRef);

    useEffect(() => {
        if (!isSelectable) setIsOpen(false);
    }, [isSelectable]);

    if (!isChecked) {
        return (
            <div aria-busy="true" className={`flex min-w-0 items-center gap-[4px] ${className}`}>
                <ProtLogo/>
                <Skeleton className="my-[4px] h-[18px] w-[110px] rounded-[4px]"/>
            </div>
        );
    }

    if (!hasCenter) {
        return (
            <div className={`flex min-w-0 items-center gap-[4px] ${className}`}>
                <ProtLogo/>
                <span className="font-bold whitespace-nowrap text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">PROT</span>
            </div>
        );
    }

    return (
        <div ref={wrapperRef} className={`relative z-30 min-w-0 ${className}`}>
            {isOpen && <button type="button" tabIndex={-1} aria-label="근무 센터 목록 닫기" onClick={closeMenuToButton} className="fixed inset-0 cursor-default"/>}
            <button ref={buttonRef} type="button" aria-haspopup="menu" aria-expanded={isOpen} onClick={() => setIsOpen(open => !open)} className="relative flex max-w-full cursor-pointer items-center gap-[4px] touch-target">
                <ProtLogo/>
                <span className="flex min-w-0 items-center gap-[8px]">
                    <span className={`min-w-0 truncate ${centerNameClassName}`}>{me.center.name}</span>
                    <ThemeImg className={`-m-px flex-none ${isOpen ? 'rotate-180' : ''}`} src="/images/trainer-home/icon_chevron_down.svg" darkSrc="/images/trainer-home/icon_chevron_down_dark.svg" width={10.1667} height={6.0833} alt=""/>
                </span>
            </button>
            {isOpen && <CenterMenu currentCenter={me.center} onClose={closeMenuToButton}/>}
        </div>
    );
}
