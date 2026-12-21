import Skeleton from "@/components/app/Skeleton";

const cardClassName = 'rounded-[15.412px] border-[0.963px] border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-supporting-fcf5f4)] pt-[14.449px] pb-[15.297px] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-background-secondary)]';

const textBoxClassName = 'pr-[72.151px] pl-[17.338px]';

const bylineTextClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const bylineRowClassName = 'mt-[19.952px] mr-[17.292px] ml-[17.598px] flex items-start border-t-[0.55px] border-[var(--prot-color-brand-primary-alpha-13)] pt-[14.024px] dark:border-[var(--prot-dark-border-default)]';

export default function PtReviewCard({review, className = ''}) {
    return (
        <div className={`${cardClassName} ${className}`}>
            <p className={`${textBoxClassName} font-normal whitespace-pre-line select-text text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]`}>{review.text}</p>
            <div className={bylineRowClassName}>
                <span className="flex size-[25.999px] flex-none items-center justify-center rounded-[13.004px] bg-[var(--prot-color-brand-primary)] font-extrabold text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-background-main)]">{review.trainerInitial}</span>
                <span className={`mt-[2.568px] ml-[8.004px] min-w-0 flex-1 truncate font-semibold ${bylineTextClassName}`}>{review.author}</span>
                <span className={`mt-[2.568px] ml-[12px] flex-none font-normal whitespace-nowrap ${bylineTextClassName}`}>{`${review.writtenDate} 작성`}</span>
            </div>
        </div>
    );
}

export function PtReviewCardSkeleton({className = ''}) {
    return (
        <div className={`${cardClassName} ${className}`}>
            <div className={`${textBoxClassName} flex flex-col gap-[6px] py-[3px]`}>
                <Skeleton className="h-[14px] w-full rounded-[4px]"/>
                <Skeleton className="h-[14px] w-full rounded-[4px]"/>
                <Skeleton className="h-[14px] w-[60%] rounded-[4px]"/>
            </div>
            <div className={bylineRowClassName}>
                <Skeleton className="size-[25.999px] flex-none rounded-[13.004px]"/>
                <div className="mt-[2.568px] ml-[8.004px] flex-1 py-[3px]">
                    <Skeleton className="h-[14px] w-[90px] rounded-[4px]"/>
                </div>
                <div className="mt-[2.568px] ml-[12px] flex-none py-[3px]">
                    <Skeleton className="h-[14px] w-[72px] rounded-[4px]"/>
                </div>
            </div>
        </div>
    );
}
