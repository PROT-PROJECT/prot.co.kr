import BackButton from "@/components/app/BackButton";
import Skeleton from "@/components/app/Skeleton";
import {NoticeType} from "@/enums/types";

export const postBadgeLabels = {
    [NoticeType.NOTICE]: '공지',
    [NoticeType.EVENT]: '이벤트',
};

export const postBadgeColorClassName = 'bg-[var(--prot-color-surface-brand-subtle)] text-[color:var(--prot-color-text-accent-contrast)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]';

const badgeClassName = `flex-none rounded-[11.045px] px-[7.235px] py-[1.472px] font-bold whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] ${postBadgeColorClassName}`;

const badgeRowClassName = 'mt-[17.87px] flex items-start gap-[7.99px]';

export const newsPostBodyClassName = 'font-normal text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

export const noticeBodyClassName = '[&_.ql-editor]:p-0! [&_.ql-editor]:leading-[1.5]! [&_.editor-wrap>*+*]:mt-[20px]! [&_h1]:font-bold [&_h1]:text-[length:var(--prot-title-fontsize)]! [&_h1]:leading-[var(--prot-title-lineheight)] [&_h2]:font-bold [&_h2]:text-[length:var(--prot-titlesmall-fontsize)]! [&_h2]:leading-[var(--prot-titlesmall-lineheight)] [&_a]:text-inherit! [&_a]:underline [&_blockquote]:my-0! [&_blockquote]:border-l-4 [&_blockquote]:border-[#ccc] [&_blockquote]:pl-[16px]! [&_code]:bg-transparent!';

export function NewsPostLayout({fallbackHref, children}) {
    return (
        <div>
            <header className="grid grid-cols-[1fr_auto_1fr] items-start px-[19px] pt-[12.13px]">
                <BackButton fallbackHref={fallbackHref} className="mt-[2.87px]"/>
                <h1 className="font-bold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">헬스장 소식</h1>
            </header>

            <main className="pr-[19.99px] pl-[20.01px]">
                {children}
            </main>
        </div>
    );
}

export function NewsPostHeading({type, date, title}) {
    return (
        <>
            <div className={badgeRowClassName}>
                <span className={badgeClassName}>{postBadgeLabels[type]}</span>
                <span className="mt-[0.04px] font-normal whitespace-nowrap text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]">{date}</span>
            </div>

            <h2 className="mt-[10.144px] font-extrabold text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">{title}</h2>
        </>
    );
}

export function NewsPostHeadingSkeleton() {
    return (
        <>
            <div className={badgeRowClassName}>
                <Skeleton className="h-[20.944px] w-[35.23px] flex-none rounded-[11.045px]"/>
                <Skeleton className="mt-[3.04px] h-[14px] w-[72px] rounded-[4px]"/>
            </div>
            <div className="mt-[10.144px] py-[4px]">
                <Skeleton className="h-[24px] w-[220px] max-w-full rounded-[4px]"/>
            </div>
        </>
    );
}
