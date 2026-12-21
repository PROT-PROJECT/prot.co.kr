import {formatWorkoutWeight} from "@/lib/util/utils";

export default function ExerciseBestSet({bestSet, className = ''}) {
    if (bestSet === null) return null;

    return (
        <p className={`flex gap-[var(--prot-shared-itemspacing-3,3px)] font-normal whitespace-nowrap text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)] ${className}`}>
            <span>{formatWorkoutWeight(bestSet.weight)}</span>
            <span>{`${bestSet.reps}rep`}</span>
        </p>
    );
}
