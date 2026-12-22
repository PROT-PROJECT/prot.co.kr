import Skeleton from "@/components/app/Skeleton";

// 세트 진행 카드 줄 (끝낸 세트, 지금 세트, 남은 세트)
// 회원앱 루틴 진행(1:7253 의 1:7310)과 트레이너앱 수업 진행 중(1:11577 의 1:11616)이 같은 Figma 모양(카드 크기, 글자 자리, 다크 값)이라 같이 쓴다

// 세트 카드 상태별 모양. 끝낸 세트는 밝은 시안만 붉은 바탕이고 다크 시안은 회색 카드다
// 테두리가 있어서 안쪽 여백은 출력값(1.143, 11.143 / 2.143, 12.143)에서 테두리 두께를 뺀 값이다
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

// 로딩 중 세트 카드 자리. Figma 처럼 4칸을 그린다
// 카드 높이는 글자 줄(18, 18.57, 18)과 간격, 위아래 여백(10.143)에 지금 세트 테두리(2px)를 더한 값이다. 한 줄의 카드는 지금 세트 카드 높이로 늘어난다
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

// sets: [{number, status(done, current, upcoming), weight(kg), reps(회)}], className: 줄 위치 (위 간격)
export default function WorkoutSetProgress({sets, className = ''}) {
    return (
        <ol className={`${listClassName} ${className}`}>
            {sets.map(set => {
                const setStyle = setStyles[set.status];

                return (
                    <li key={set.number} className={`flex min-w-0 flex-col gap-px rounded-[12px] px-[0.143px] py-[10.143px] text-center ${setStyle.cardClassName}`}>
                        <span className={`font-extrabold whitespace-nowrap ${captionClassName} ${setStyle.labelClassName}`}>{getSetLabel(set)}</span>
                        {/* Figma 에서 무게와 단위 묶음은 카드 가운데보다 4.5px 오른쪽에 있다 */}
                        {/* 무게 0 은 입력 카드처럼 단위 없이 맨몸으로 쓴다 (정해야할것 09-D). 단위가 없어 가운데에 둔다 */}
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
