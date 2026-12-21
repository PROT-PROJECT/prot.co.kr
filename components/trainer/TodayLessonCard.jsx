'use client';

import Link from "next/link";
import {useState} from "react";
import {labelClassName} from "@/components/app/commonClassNames";
import LessonStartConfirmModal from "@/components/trainer/LessonStartConfirmModal";
import {bodySmallClassName, primaryTextClassName, secondaryTextClassName} from "@/components/trainer/trainerClassNames";
import {LessonStatus} from "@/enums/statuses";
import {formatTime, getLessonBodyPartLabel, getMinutesBetween} from "@/lib/util/utils";

const buttonClassName = `flex h-[40px] w-full cursor-pointer items-center justify-center rounded-[100px] bg-[var(--prot-color-brand-primary)] px-[8px] text-center font-semibold whitespace-nowrap text-[color:var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] ${labelClassName}`;

const cardClassName = 'mt-[18px] flex flex-col gap-[var(--prot-shared-itemspacing-10,10px)] rounded-[var(--prot-shared-cornerradius-18,18px)] border border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-surface-canvas)] px-[14.333px] pt-[16.333px] pb-[14.333px] drop-shadow-[0px_1px_1px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-background-secondary)] dark:drop-shadow-none';

const formatLessonDetail = (lesson) => [
    getLessonBodyPartLabel(lesson),
    `${getMinutesBetween(lesson.scheduled_started_at, lesson.scheduled_ended_at)}분`,
    `${lesson.round}회차`,
].filter(Boolean).join(', ');

export default function TodayLessonCard({lesson, userName, centerUserId}) {
    const [isOpen, setIsOpen] = useState(false);
    const isInProgress = lesson.status === LessonStatus.IN_PROGRESS;

    return (
        <>
            <section className={cardClassName}>
                <div className="flex flex-col gap-[var(--prot-shared-itemspacing-2,2px)]">
                    <h2 className={`font-bold ${bodySmallClassName} ${primaryTextClassName}`}>
                        {isInProgress ? '오늘의 PT 진행 중' : `오늘의 PT ${formatTime(lesson.scheduled_started_at)} 시작 예정`}
                    </h2>
                    <p className={`font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>{formatLessonDetail(lesson)}</p>
                </div>
                {isInProgress ? (
                    <Link href={`/trainer/lessons/${lesson.id}`} className={buttonClassName}>수업 이어하기</Link>
                ) : (
                    <button type="button" aria-haspopup="dialog" aria-expanded={isOpen} onClick={() => setIsOpen(true)} className={buttonClassName}>수업 시작하기</button>
                )}
            </section>

            {!isInProgress && <LessonStartConfirmModal isOpen={isOpen} onClose={() => setIsOpen(false)} lesson={lesson} userName={userName} centerUserId={centerUserId}/>}
        </>
    );
}
