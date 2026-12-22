'use client';

import ThemeImg from "@/components/ThemeImg";
import Skeleton from "@/components/app/Skeleton";
import {bodySmallClassName, captionClassName, primaryTextClassName, secondaryTextClassName} from "@/components/trainer/trainerClassNames";

// 트레이너앱 운동추가, 기구 라이브러리의 운동 카드. Figma 운동추가_트레이너(1:12649), 다크(31:28663)의 PROT / Card (Exercise 83 Selected, Exercise 84 Default)
// Figma 에 고른 모습과 고르지 않은 모습이 있어서 눌러 고르고 푼다. 두 목록(ExercisePicker, ExerciseLibraryPicker)이 두 줄 칸(grid-cols-2)에 넣는다
// 기구 라이브러리의 이미 보유한 운동(isOwned)은 고름 원 자리에 '보유 중'을 그린다. Figma 에 없는 모습이라 원과 같은 높이의 작은 글자 칸으로 둔다
//   누를 수 있게 두고(disabled 아님) 누르면 기구 라이브러리가 보유 중이라고 알린다 (사용자 지시 12-14)
//   고른 뒤에 같은 센터 트레이너나 대표가 보유 기구에 넣어 보유 중이 된 카드는 고름 원을 그대로 그려 눌러 풀 수 있게 한다

// 다크 시안은 고른 카드만 그림자가 없다
const cardClassName = 'relative flex h-[112px] w-full cursor-pointer flex-col items-start gap-[6px] rounded-[var(--prot-shared-cornerradius-18,18px)] border px-[12px] py-[10px] text-left drop-shadow-[0px_1px_1px_rgba(23,23,23,0.04)]';

const selectedCardClassName = 'border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-surface-canvas)] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-background-secondary)] dark:drop-shadow-none';

// 오른쪽 위 고름 원, '보유 중' 자리
const markClassName = 'absolute top-[11px] right-[11px] rounded-[var(--prot-shared-cornerradius-22,22px)]';

const otherCardClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)]';

// 받는 동안 운동 카드 자리. 아이콘(36px), 이름(14px 글자, 20px 줄), 기구(12px 글자, 18px 줄), 고름 원 자리를 막대로 그린다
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

// exercise: 운동 (ExerciseResource), isSelected: 고른 운동인지, onToggle: 카드를 눌렀을 때, isOwned: 기구 라이브러리에서 이미 보유한 운동인지
// '보유 중' 카드는 고르고 푸는 카드가 아니라서 aria-pressed 를 달지 않는다
export default function ExerciseCard({exercise, isSelected, onToggle, isOwned = false}) {
    const hasOwnedMark = isOwned && !isSelected;

    return (
        <li className="min-w-0">
            <button type="button" aria-pressed={hasOwnedMark ? undefined : isSelected} onClick={onToggle} className={`${cardClassName} ${isSelected ? selectedCardClassName : otherCardClassName}`}>
                {/* PROT / Icon Button (Kind=Icon Button 37) */}
                <span className="flex size-[36px] flex-none items-center justify-center rounded-[var(--prot-shared-cornerradius-10,10px)] bg-[var(--prot-color-surface-canvas)] p-[9px] dark:bg-[var(--prot-dark-background-secondary)]">
                    <ThemeImg className="flex-none" src="/images/trainer-routines/icon_dumbbell.svg" darkSrc="/images/trainer-routines/icon_dumbbell_dark.svg" width={18} height={18} alt=""/>
                </span>
                {/* 운동 이름과 기구는 API 값이라 한 줄로 두고 길면 말줄임한다. 고름 원 자리만큼 이름 오른쪽을 비운다. 기구가 없는 운동은 기구 줄을 비운다 */}
                <span className={`w-full truncate pr-[26px] font-bold ${bodySmallClassName} ${primaryTextClassName}`}>{exercise.name}</span>
                {exercise.equipment !== null && <span className={`w-full truncate font-normal ${captionClassName} ${secondaryTextClassName}`}>{exercise.equipment}</span>}
                {/* 고름 표시. 고르지 않은 원 안의 빈 칸(10x14)은 Figma 에서 보이지 않아 넣지 않았다. 고르지 않은 보유 운동은 원 대신 '보유 중' 이다 */}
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
