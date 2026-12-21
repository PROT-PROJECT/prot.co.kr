import Skeleton from "@/components/app/Skeleton";
import {FormatSatisfactionKeyword} from "@/enums/types";
import {TOP_KEYWORD_COUNT} from "@/lib/util/constants";
import {formatNumber} from "@/lib/util/utils";

const listClassName = 'flex flex-wrap justify-center gap-[6px]';

const chipClassName = 'flex h-[28px] items-center rounded-[100px] px-[10px] text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)]';

export default function TrainerTopKeywords({topKeywords, className}) {
    if (topKeywords.length === 0) return null;

    return (
        <ul aria-label="회원이 많이 고른 키워드" className={`${listClassName} ${className}`}>
            {topKeywords.map(topKeyword => (
                <li key={topKeyword.keyword} className={`${chipClassName} gap-[4px] bg-[var(--prot-color-surface-canvas)] whitespace-nowrap dark:bg-[var(--prot-dark-background-secondary)]`}>
                    <span className="font-bold text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)]">{FormatSatisfactionKeyword[topKeyword.keyword]}</span>
                    <span className="font-semibold text-[color:var(--prot-color-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">
                        {formatNumber(topKeyword.count)}
                        <span className="sr-only">명</span>
                    </span>
                </li>
            ))}
        </ul>
    );
}

export function TrainerTopKeywordsSkeleton({className}) {
    return (
        <div className={`${listClassName} ${className}`}>
            {Array.from({length: TOP_KEYWORD_COUNT}, (_, index) => <Skeleton key={index} className={`${chipClassName} w-[96px]`}/>)}
        </div>
    );
}
