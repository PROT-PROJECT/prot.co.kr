'use client';

import Link from "next/link";
import {useState} from "react";
import {labelClassName} from "@/components/app/commonClassNames";
import LessonStartConfirmModal from "@/components/trainer/LessonStartConfirmModal";
import {bodySmallClassName, primaryTextClassName, secondaryTextClassName} from "@/components/trainer/trainerClassNames";
import {LessonStatus} from "@/enums/statuses";
import {formatTime, getLessonBodyPartLabel, getMinutesBetween} from "@/lib/util/utils";

// 회원 상세의 오늘의 PT 카드와, 그 카드의 수업 시작하기가 띄우는 수업시작확정 모달(LessonStartConfirmModal)
// 카드: Figma PROT / Card (Kind=Content 67, State=Selected). 테두리가 있어서 변수 이름의 여백 값을 쓴다. 다크 시안은 바탕이 진하고 그림자가 없다
// 값은 회원 상세 API 의 today_lesson 이다 (설계 11 화면별 API 54, 08 의 55)
//   제목 '오늘의 PT 19:00 시작 예정'(Figma 가운뎃점은 쉼표 없이 뺀다, 사용자 지시 12-07), 내용 '하체, 60분, 11회차' (Figma 가운뎃점은 쉼표). 부위는 시작 전 수업에 일지가 없어 빠진다
// 카드의 그림자(drop-shadow)는 filter 라서 그 안에 둔 fixed 요소가 카드 기준으로 놓인다. 모달은 카드 밖에 둔다
// 이미 시작한 오늘 수업의 카드는 Figma 에 없어 아래처럼 정했다 (사용자 지시 12-01, 확정된 것 트레이너연동-11)
//   시작한 수업이면 제목을 '오늘의 PT 진행 중' 으로 쓰고 버튼은 [수업 이어하기] 로 수업 진행 중 화면에 바로 간다
// 예약 시간이 끝나도록 시작하지 않은 수업은 서버가 오늘의 PT 에 넣지 않는다 (홈 다음 수업과 같은 기준, 정해야할것 트레이너-18)
//   카드를 띄워 둔 사이 예약 시간이 지나면 수업 루틴 선택 [수업 시작]이 수업을 다시 받아 예약 시간이 지났어요 모달(Figma 수정본 1005:22271)을 띄운다 (LessonRoutineSelect)

const buttonClassName = `flex h-[40px] w-full cursor-pointer items-center justify-center rounded-[100px] bg-[var(--prot-color-brand-primary)] px-[8px] text-center font-semibold whitespace-nowrap text-[color:var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] ${labelClassName}`;

const cardClassName = 'mt-[18px] flex flex-col gap-[var(--prot-shared-itemspacing-10,10px)] rounded-[var(--prot-shared-cornerradius-18,18px)] border border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-surface-canvas)] px-[14.333px] pt-[16.333px] pb-[14.333px] drop-shadow-[0px_1px_1px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-background-secondary)] dark:drop-shadow-none';

// 수업 내용 한 줄. 부위(일지가 있을 때), 1회 시간, 회차
const formatLessonDetail = (lesson) => [
    getLessonBodyPartLabel(lesson),
    `${getMinutesBetween(lesson.scheduled_started_at, lesson.scheduled_ended_at)}분`,
    `${lesson.round}회차`,
].filter(Boolean).join(' · ');

// lesson: 회원 상세 API 의 today_lesson (LessonResource, journal 포함), userName: 회원 이름, centerUserId: 회원(CenterUser) id
export default function TodayLessonCard({lesson, userName, centerUserId}) {
    const [isOpen, setIsOpen] = useState(false);
    const isInProgress = lesson.status === LessonStatus.IN_PROGRESS;

    return (
        <>
            <section className={cardClassName}>
                <div className="flex flex-col gap-[var(--prot-shared-itemspacing-2,2px)]">
                    <h2 className={`font-bold ${bodySmallClassName} ${primaryTextClassName}`}>
                        {isInProgress ? '오늘의 PT · 진행 중' : `오늘의 PT · ${formatTime(lesson.scheduled_started_at)} 시작 예정`}
                    </h2>
                    <p className={`font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>{formatLessonDetail(lesson)}</p>
                </div>
                {/* PROT / Button (Kind=Primary, Size=Small). Large 와 달리 그림자가 없다 */}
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
