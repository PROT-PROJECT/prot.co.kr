import {formatWorkoutWeight} from "@/lib/util/utils";

/*
 * 수업일지 운동 카드의 대표 세트 줄 '50kg 10rep'. 대표 세트는 가장 무거운 세트(같으면 횟수가 많은 세트)이고, 트레이너가 수업일지에서 고쳤으면 그 값이다
 * 회원앱 수업일지확인(LessonJournalDetail), 트레이너앱 수업일지 확인(TrainerLessonJournal), 대표 웹 수업일지 패널(LessonJournalPanel)이 같이 쓴다
 * bestSet: 대표 세트 {weight, reps}. 기록한 세트가 없으면 null 이라 줄을 그리지 않는다. 무게 0 은 맨몸이다
 * className: 줄 자리 (위 간격, 왼쪽 여백)
 */
export default function ExerciseBestSet({bestSet, separator = null, className = ''}) {
    if (bestSet === null) return null;

    return (
        <p className={`flex gap-[var(--prot-shared-itemspacing-3,3px)] font-normal whitespace-nowrap text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)] ${className}`}>
            <span>{formatWorkoutWeight(bestSet.weight)}</span>
            {separator && <span>{separator}</span>}
            <span>{`${bestSet.reps}rep`}</span>
        </p>
    );
}
