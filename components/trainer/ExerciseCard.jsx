'use client';

import ThemeImg from "@/components/ThemeImg";
import Skeleton from "@/components/app/Skeleton";
import {bodySmallClassName, captionClassName, primaryTextClassName, secondaryTextClassName} from "@/components/trainer/trainerClassNames";

const cardClassName = 'relative flex h-[112px] w-full cursor-pointer flex-col items-start gap-[6px] rounded-[var(--prot-shared-cornerradius-18,18px)] border px-[12px] py-[10px] text-left drop-shadow-[0px_1px_1px_rgba(23,23,23,0.04)]';

const selectedCardClassName = 'border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-surface-canvas)] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-background-secondary)] dark:drop-shadow-none';

const markClassName = 'absolute top-[11px] right-[11px] rounded-[var(--prot-shared-cornerradius-22,22px)]';

const otherCardClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)]';

export function ExerciseCardSkeleton() {
    return (
        <li className="min-w-0">
            <div className={`${cardClassName} cursor-default ${otherCardClassName}`}>
                <Skeleton className="size-[36px] rounded-[var(--prot-shared-cornerradius-10,10px)]"/>
                <Skeleton className="my-[3px] h-[14px] w-[80%] rounded-[4px]"/>
                <Skeleton className="my-[3px] h-[12px] w-[56%] rounded-[4px]"/>
                <span className="absolute top-[11px] right-[11px] size-[22px] rounded-[var(--prot-shared-cornerradius-22,22px)] border border-[var(--prot-color-supporting-0f172a-alpha-13)] dark:border-[var(--prot-dark-border-default)]"/>
            </div>
        </li>
    );
}

export default function ExerciseCard({exercise, isSelected, onToggle, isOwned = false}) {
    const hasOwnedMark = isOwned && !isSelected;

    return (
        <li className="min-w-0">
            <button type="button" aria-pressed={hasOwnedMark ? undefined : isSelected} onClick={onToggle} className={`${cardClassName} ${isSelected ? selectedCardClassName : otherCardClassName}`}>
                <span className="flex size-[36px] flex-none items-center justify-center rounded-[var(--prot-shared-cornerradius-10,10px)] bg-[var(--prot-color-surface-canvas)] p-[9px] dark:bg-[var(--prot-dark-background-secondary)]">
                    <ThemeImg className="flex-none" src="/images/trainer-routines/icon_dumbbell.svg" darkSrc="/images/trainer-routines/icon_dumbbell_dark.svg" width={18} height={18} alt=""/>
                </span>
                <span className={`w-full truncate pr-[26px] font-bold ${bodySmallClassName} ${primaryTextClassName}`}>{exercise.name}</span>
                {exercise.equipment !== null && <span className={`w-full truncate font-normal ${captionClassName} ${secondaryTextClassName}`}>{exercise.equipment}</span>}
                {isSelected && (
                    <span className={`${markClassName} flex size-[22px] items-center justify-center bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]`}>
                        <ThemeImg className="flex-none" src="/images/user-trainers/icon_check.svg" darkSrc="/images/user-trainers/icon_check_dark.svg" width={12} height={12} alt=""/>
                    </span>
                )}
                {hasOwnedMark && (
                    <span className={`${markClassName} flex h-[22px] items-center bg-[var(--prot-color-surface-canvas)] px-[8px] font-semibold whitespace-nowrap dark:bg-[var(--prot-dark-background-secondary)] ${captionClassName} ${secondaryTextClassName}`}>보유 중</span>
                )}
                {!isSelected && !isOwned && (
                    <span className={`${markClassName} size-[22px] border border-[var(--prot-color-supporting-0f172a-alpha-13)] bg-[var(--prot-color-surface-default)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]`}/>
                )}
            </button>
        </li>
    );
}
