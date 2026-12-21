'use client';

import {useState} from "react";
import ThemeImg from "@/components/ThemeImg";
import InfiniteList from "@/components/InfiniteList";
import Skeleton from "@/components/app/Skeleton";
import {FormatBodyPart} from "@/enums/types";

const cardClassName = 'flex flex-col items-center gap-[var(--prot-shared-itemspacing-12,12px)] overflow-clip rounded-[var(--prot-shared-cornerradius-18,18px)] border bg-[var(--prot-color-surface-default)] px-[14px] py-[16px] shadow-[0px_1px_2px_0px_rgba(23,23,23,0.04)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[0px_4px_12px_0px_rgba(20,20,20,0.2),inset_0px_1px_0px_0px_rgba(255,255,255,0.05)]';

const selectedBorderClassName = 'border-[var(--prot-color-supporting-ff9fa1)] dark:border-[var(--prot-dark-brand-primary)]';

const defaultBorderClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-7)] dark:border-[var(--prot-dark-border-default)]';

const secondaryTextClassName = 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const captionClassName = 'text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)]';

const cardContentClassName = 'flex w-full flex-col gap-[12px]';

const cardInfoClassName = 'flex w-full flex-col gap-[var(--prot-shared-itemspacing-5,5px)]';

const titleRowClassName = 'flex flex-wrap items-center gap-x-[6px]';

const badgeShapeClassName = `flex h-[24px] flex-none items-center justify-center rounded-[var(--prot-shared-cornerradius-6,6px)] px-[8px] font-bold whitespace-nowrap ${captionClassName}`;

const badgeClassName = `bg-[var(--prot-color-text-primary-alpha-10)] text-[color:var(--prot-color-text-primary)] dark:bg-[var(--prot-dark-surface-selected)] dark:text-[color:var(--prot-dark-text-primary)] ${badgeShapeClassName}`;

const draftBadgeClassName = `border border-dashed border-[var(--prot-light-text-tertiary)] text-[color:var(--prot-light-text-secondary)] dark:border-[var(--prot-dark-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)] ${badgeShapeClassName}`;

const chipRowClassName = 'flex w-full flex-wrap gap-[var(--prot-shared-itemspacing-4,4px)]';

const routineListClassName = 'flex flex-col gap-[12px]';

export const routineStartButtonClassName = 'flex h-[40px] w-full items-center justify-center rounded-[100px] bg-[var(--prot-color-brand-primary)] px-[8px] font-semibold whitespace-nowrap text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] text-[color:var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]';

function RoutineCard({routine, isSelected = false, onSelect = null, action = null}) {
    const isSelectable = onSelect !== null;
    const ContentTag = isSelectable ? 'button' : 'div';
    const contentProps = isSelectable ? {type: 'button', onClick: onSelect, 'aria-pressed': isSelected, className: `cursor-pointer text-left ${cardContentClassName}`} : {className: cardContentClassName};

    return (
        <li className={`${cardClassName} ${isSelected ? selectedBorderClassName : defaultBorderClassName}`}>
            <ContentTag {...contentProps}>
                <span className={cardInfoClassName}>
                    <span className={titleRowClassName}>
                        <span className="min-w-0 font-extrabold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">{routine.title}</span>
                        {routine.body_part !== null && <span className={badgeClassName}>{FormatBodyPart[routine.body_part]}</span>}
                        {routine.is_draft === 1 && <span className={draftBadgeClassName}>임시저장</span>}
                    </span>
                    <span className={`flex flex-wrap items-center gap-x-[8px] font-normal text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] ${secondaryTextClassName}`}>
                        <span className="flex items-center gap-[2.89px]">
                            <ThemeImg className="flex-none" src="/images/user-routine/icon_dumbbell.svg" darkSrc="/images/user-routine/icon_dumbbell_dark.svg" width={11} height={11} alt=""/>
                            {routine.routine_exercises_count}개
                        </span>
                        {routine.target_minutes !== null && (
                            <span className="flex items-center gap-[2.89px]">
                                <ThemeImg className="flex-none" src="/images/user-routine/icon_clock.svg" darkSrc="/images/user-routine/icon_clock_dark.svg" width={11} height={11} alt=""/>
                                {routine.target_minutes}분
                            </span>
                        )}
                    </span>
                </span>

                {routine.routine_exercises.length > 0 && (
                    <span className={chipRowClassName}>
                        {routine.routine_exercises.map(routineExercise => (
                            <span key={routineExercise.id} className="flex h-[27px] max-w-full min-w-0 flex-none items-center gap-[4px] rounded-[var(--prot-shared-cornerradius-8,8px)] border border-[var(--prot-color-supporting-f7f7f7)] bg-[var(--prot-color-supporting-f7f7f7)] px-[9.5px] py-[3.5px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-secondary)]">
                                <span className={`flex size-[14px] flex-none items-center justify-center rounded-[var(--prot-shared-cornerradius-14,14px)] bg-[var(--prot-color-text-secondary)] font-extrabold text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-surface-selected)] dark:text-[color:var(--prot-dark-text-secondary)] ${captionClassName}`}>{routineExercise.order}</span>
                                <span className={`min-w-0 truncate font-bold ${captionClassName} ${secondaryTextClassName}`}>{routineExercise.exercise.name}</span>
                            </span>
                        ))}
                    </span>
                )}
            </ContentTag>

            {isSelected && action}
        </li>
    );
}

const skeletonCardIds = [1, 2, 3, 4];

const skeletonChipWidthClassNames = ['w-[106.78px]', 'w-[117.09px]', 'w-[72.89px]', 'w-[83.27px]', 'w-[104.02px]', 'w-[93.64px]'];

export function RoutineListSkeleton({startLabel = null}) {
    return (
        <ul aria-busy="true" className={routineListClassName}>
            {skeletonCardIds.map(cardId => {
                const isSelected = startLabel !== null && cardId === skeletonCardIds[0];

                return (
                    <li key={cardId} className={`${cardClassName} ${isSelected ? selectedBorderClassName : defaultBorderClassName}`}>
                        <div className={cardContentClassName}>
                            <div className={cardInfoClassName}>
                                <div className={titleRowClassName}>
                                    <div className="py-[4px]">
                                        <Skeleton className="h-[16px] w-[110px] rounded-[4px]"/>
                                    </div>
                                    <Skeleton className="h-[24px] w-[38px] rounded-[var(--prot-shared-cornerradius-6,6px)]"/>
                                </div>
                                <div className="py-[3px]">
                                    <Skeleton className="h-[14px] w-[96px] rounded-[4px]"/>
                                </div>
                            </div>
                            <div className={chipRowClassName}>
                                {skeletonChipWidthClassNames.map(widthClassName => (
                                    <Skeleton key={widthClassName} className={`h-[27px] flex-none rounded-[var(--prot-shared-cornerradius-8,8px)] ${widthClassName}`}/>
                                ))}
                            </div>
                        </div>

                        {isSelected && <span className={routineStartButtonClassName}>{startLabel}</span>}
                    </li>
                );
            })}
        </ul>
    );
}

export function SelectableRoutineList({data, renderAction}) {
    const [selectedRoutineId, setSelectedRoutineId] = useState(data.pages[0].data[0].id);

    return (
        <ul className={routineListClassName}>
            <InfiniteList data={data} renderer={routine => (
                <RoutineCard
                    key={routine.id}
                    routine={routine}
                    isSelected={routine.id === selectedRoutineId}
                    onSelect={() => setSelectedRoutineId(routine.id)}
                    action={renderAction(routine)}
                />
            )}/>
        </ul>
    );
}

export function RoutineCardList({data}) {
    return (
        <ul className={routineListClassName}>
            <InfiniteList data={data} renderer={routine => <RoutineCard key={routine.id} routine={routine}/>}/>
        </ul>
    );
}
