import Link from "next/link";
import Skeleton from "@/components/app/Skeleton";
import {NoticeType} from "@/enums/types";

const noticeBadge = {
    label: '공지',
    className: 'px-[6.805px] bg-[var(--prot-color-brand-primary-alpha-10)] text-[color:var(--prot-color-text-accent-contrast)] dark:bg-[var(--prot-dark-brand-tint)] dark:text-[color:var(--prot-dark-text-primary)]',
};

const eventBadge = {
    label: '이벤트',
    className: 'px-[5.965px] bg-[var(--prot-color-status-success-alpha-10)] text-[color:var(--prot-color-status-success)] dark:bg-[var(--prot-dark-feedback-successSurface)] dark:text-[color:var(--prot-dark-feedback-success)]',
};

const badges = {
    [NoticeType.NOTICE]: noticeBadge,
    [NoticeType.EVENT]: eventBadge,
};

const rowClassName = 'flex items-start gap-x-[10.01px] rounded-[var(--prot-list-cornerradius-18,18px)] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] pt-[13.33px] pr-[9.84px] pb-[13.34px] pl-[13.66px] drop-shadow-[0px_1px_1px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:drop-shadow-none';

export default function PostRow({post, href, onClick}) {
    const badge = badges[post.type];
    const content = (
        <>
            <span className={`mt-[0.33px] flex-none rounded-[var(--prot-list-cornerradius-6,6px)] py-[0.665px] text-center font-bold whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] ${badge.className}`}>{badge.label}</span>
            <p className="min-w-0 flex-1 font-semibold wrap-anywhere text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">{post.title}</p>
            <span className="mt-[0.33px] flex-none font-normal whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]">{post.date}</span>
        </>
    );

    if (href) {
        return <Link href={href} onClick={onClick} className={`${rowClassName} cursor-pointer`}>{content}</Link>;
    }

    return <div className={rowClassName}>{content}</div>;
}

const badgeSkeletonWidthClassNames = {
    [NoticeType.NOTICE]: 'w-[34.36px]',
    [NoticeType.EVENT]: 'w-[43.05px]',
};

export function PostRowSkeleton({type}) {
    return (
        <div className={rowClassName}>
            <Skeleton className={`mt-[0.33px] h-[19.31px] flex-none rounded-[var(--prot-list-cornerradius-6,6px)] ${badgeSkeletonWidthClassNames[type] ?? badgeSkeletonWidthClassNames[NoticeType.NOTICE]}`}/>
            <div className="min-w-0 flex-1">
                <Skeleton className="my-[3px] h-[14px] w-[160px] max-w-full rounded-[4px]"/>
            </div>
            <Skeleton className="mt-[3.33px] mb-[3px] h-[12px] w-[40px] flex-none rounded-[4px]"/>
        </div>
    );
}
