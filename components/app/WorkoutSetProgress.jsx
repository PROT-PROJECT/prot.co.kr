import Skeleton from "@/components/app/Skeleton";

const setStyles = {
    done: {
        cardClassName: 'border border-[var(--prot-color-brand-primary-alpha-20)] bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-text-inverse)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-secondary)]',
        labelClassName: '',
        unitClassName: 'dark:opacity-70',
    },
    current: {
        cardClassName: 'border-2 border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-surface-default)] text-[color:var(--prot-color-supporting-131313)] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]',
        labelClassName: 'opacity-85',
        unitClassName: 'opacity-70',
    },
    upcoming: {
        cardClassName: 'border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] text-[color:var(--prot-light-text-secondary)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-secondary)]',
        labelClassName: '',
        unitClassName: 'text-[color:var(--prot-color-text-muted-contrast)] dark:text-[color:var(--prot-dark-text-secondary)] dark:opacity-70',
    },
};

const getSetLabel = (set) => {
    if (set.status === 'done') return '✓ 완료';
    if (set.status === 'current') return '진행 중';
    return `SET ${set.number}`;
};

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

const captionClassName = 'text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)]';

const listClassName = 'grid grid-cols-4 gap-[6px]';

const skeletonSetNumbers = [1, 2, 3, 4];

export function WorkoutSetProgressSkeleton({className = ''}) {
    return (
        <div className={`${listClassName} ${className}`}>
            {skeletonSetNumbers.map(setNumber => (
                <Skeleton key={setNumber} className="h-[80.86px] rounded-[12px]"/>
            ))}
        </div>
    );
}

export default function WorkoutSetProgress({sets, className = ''}) {
    return (
        <ol className={`${listClassName} ${className}`}>
            {sets.map(set => {
                const setStyle = setStyles[set.status];

                return (
                    <li key={set.number} className={`flex min-w-0 flex-col gap-px rounded-[12px] px-[0.143px] py-[10.143px] text-center ${setStyle.cardClassName}`}>
                        <span className={`font-extrabold whitespace-nowrap ${captionClassName} ${setStyle.labelClassName}`}>{getSetLabel(set)}</span>
                        {set.weight === 0 ? (
                            <span className="flex h-[18.57px] items-start justify-center font-extrabold whitespace-nowrap">
                                <span className={bodySmallClassName}>맨몸</span>
                            </span>
                        ) : (
                            <span className="flex h-[18.57px] items-start justify-center gap-[4px] pl-[8.95px] font-extrabold whitespace-nowrap">
                                <span className={bodySmallClassName}>{set.weight}</span>
                                <span className={`mt-[2.57px] ${captionClassName} ${setStyle.unitClassName}`}>kg</span>
                            </span>
                        )}
                        <span className={`font-bold whitespace-nowrap opacity-75 ${captionClassName}`}>{set.reps}회</span>
                    </li>
                );
            })}
        </ol>
    );
}
