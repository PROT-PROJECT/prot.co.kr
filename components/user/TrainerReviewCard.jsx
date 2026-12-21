import {ReviewMenuButton, ReviewMenuPlaceholder} from "@/components/app/MoreDots";
import ReviewReplyBox from "@/components/app/ReviewReplyBox";
import Skeleton from "@/components/app/Skeleton";
import {formatRelativeDate} from "@/lib/util/utils";

const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const secondaryTextClassName = 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

const captionClassName = 'text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)]';

const cardClassName = 'flex min-h-[150px] flex-col rounded-[var(--prot-shared-cornerradius-18,18px)] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[19px] pt-[13px] pb-[16px] drop-shadow-[0px_1px_1px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)]';

const headerRowClassName = 'flex h-[24px] items-center gap-[4px]';

const footerRowClassName = 'mt-auto flex h-[36px] items-end justify-end pt-[12px]';

const dateClassName = 'flex h-[24px] flex-none items-center';

export default function TrainerReviewCard({review, onMenuOpen}) {
    return (
        <li className={cardClassName}>
            <div className={headerRowClassName}>
                <span className={`min-w-0 truncate font-bold ${bodySmallClassName} ${primaryTextClassName}`}>{review.author_name}</span>
                <span className={`flex-none font-medium whitespace-nowrap ${captionClassName} ${secondaryTextClassName}`}>{`PT ${review.round}회차`}</span>
                <ReviewMenuButton onClick={onMenuOpen}/>
            </div>
            <p className={`mt-[12px] font-normal wrap-anywhere whitespace-pre-line select-text ${bodySmallClassName} ${primaryTextClassName}`}>{review.content}</p>
            {review.reply !== null && <ReviewReplyBox label="트레이너 답글" reply={review.reply} className="mt-[12px]"/>}
            <div className={footerRowClassName}>
                <span className={`${dateClassName} font-normal whitespace-nowrap ${captionClassName} ${secondaryTextClassName}`}>{formatRelativeDate(review.created_at)}</span>
            </div>
        </li>
    );
}

export function TrainerReviewCardSkeleton() {
    return (
        <li className={cardClassName}>
            <div className={headerRowClassName}>
                <div className="py-[3px]">
                    <Skeleton className="h-[14px] w-[40px] rounded-[4px]"/>
                </div>
                <div className="py-[3px]">
                    <Skeleton className="h-[12px] w-[52px] rounded-[4px]"/>
                </div>
                <ReviewMenuPlaceholder/>
            </div>
            <div className="mt-[12px] py-[3px]">
                <Skeleton className="h-[14px] w-full rounded-[4px]"/>
            </div>
            <div className={footerRowClassName}>
                <div className={dateClassName}>
                    <Skeleton className="h-[12px] w-[32px] rounded-[4px]"/>
                </div>
            </div>
        </li>
    );
}
