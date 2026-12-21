import {bodySmallClassName, captionClassName, primaryTextClassName} from "@/components/trainer/trainerClassNames";

const unitClassName = `font-normal ${captionClassName} text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]`;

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
