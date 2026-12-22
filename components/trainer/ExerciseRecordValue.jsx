import {bodySmallClassName, captionClassName, primaryTextClassName} from "@/components/trainer/trainerClassNames";

const unitClassName = `font-normal ${captionClassName} text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]`;

/*
 * 운동 기록 수치 '80 kg | 8 회' (Figma PROT / 운동 기록 수치 986:19434). 수업일지 작성, 수정의 운동 행과 지난 수업 기록의 운동 기록 카드가 같이 쓴다
 * 무게 칸은 최소 40px, 횟수 칸은 최소 25px 이고 오른쪽으로 붙인다. 숫자는 API 값이라 길면 칸이 늘어난다
 * record: 대표 기록 {weight, reps} (best_set 이나 고친 값). 기록이 없으면(null) 그리지 않는다. 무게 0 은 세트 입력 카드처럼 단위 없이 맨몸이다
 */
export default function ExerciseRecordValue({record}) {
    if (record === null) return null;

    return (
        <span className="flex flex-none items-center gap-[8px]">
            <span className="flex min-w-[40px] items-center justify-end gap-[2px] whitespace-nowrap">
                <span className={`font-medium ${bodySmallClassName} ${primaryTextClassName}`}>{record.weight === 0 ? '맨몸' : record.weight}</span>
                {record.weight !== 0 && <span className={unitClassName}>kg</span>}
            </span>
            <span className="h-[12px] w-px bg-[var(--prot-color-border-default)] dark:bg-[var(--prot-dark-border-default)]"/>
            <span className="flex min-w-[25px] items-center justify-end gap-[2px] whitespace-nowrap">
                <span className={`font-medium ${bodySmallClassName} ${primaryTextClassName}`}>{record.reps}</span>
                <span className={unitClassName}>회</span>
            </span>
        </span>
    );
}
