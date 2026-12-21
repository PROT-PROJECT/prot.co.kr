import Link from "next/link";
import Skeleton from "@/components/app/Skeleton";

const variants = {
    gym: {
        nameClassName: 'leading-[var(--prot-body-lineheight)]',
        nameSkeletonClassName: 'py-[4px]',
        linkClassName: 'rounded-[var(--prot-shared-cornerradius-4,4px)] px-[var(--prot-shared-paddingleft-10,10px)] py-[var(--prot-shared-paddingtop-4,4px)]',
    },
    trainer: {
        nameClassName: 'leading-[20px]',
        nameSkeletonClassName: 'py-[2px]',
        linkClassName: 'flex h-[30px] w-[71px] items-center justify-center rounded-[6px] px-[8px] py-[6px]',
    },
};

const cardClassName = 'flex h-[72px] items-center gap-[8px] rounded-[var(--prot-shared-cornerradius-18,18px)] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[14px] drop-shadow-[0px_1px_1px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)]';

const textColumnClassName = 'flex min-w-0 flex-1 flex-col gap-[var(--prot-shared-itemspacing-3,3px)]';

const linkBadgeClassName = 'flex-none bg-[var(--prot-color-brand-primary-alpha-4)] text-center font-extrabold whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-light-brand-cta-accessible)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]';

export default function InitialLinkCard({initial, name, description, href, linkLabel, variant, className, onLinkClick, linkProps}) {
    const variantStyle = variants[variant];

    return (
        <div className={`${cardClassName} ${className}`}>
            <div className="flex min-w-0 flex-1 items-center gap-[var(--prot-shared-itemspacing-12,12px)]">
                <span className="flex size-[44px] flex-none items-center justify-center rounded-[22px] bg-[var(--prot-color-brand-primary)] font-extrabold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-background-main)]">{initial}</span>
                <div className={textColumnClassName}>
                    <span className={`truncate font-bold text-[length:var(--prot-body-fontsize)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)] ${variantStyle.nameClassName}`}>{name}</span>
                    <span className="truncate font-normal text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">{description}</span>
                </div>
            </div>
            {href ? (
                <Link href={href} className={`relative cursor-pointer touch-target ${linkBadgeClassName} ${variantStyle.linkClassName}`}>{linkLabel}</Link>
            ) : (
                <button type="button" onClick={onLinkClick} {...linkProps} className={`relative cursor-pointer touch-target ${linkBadgeClassName} ${variantStyle.linkClassName}`}>{linkLabel}</button>
            )}
        </div>
    );
}

export function InitialLinkCardSkeleton({linkLabel, variant, className}) {
    const variantStyle = variants[variant];

    return (
        <div aria-busy="true" className={`${cardClassName} ${className}`}>
            <div className="flex min-w-0 flex-1 items-center gap-[var(--prot-shared-itemspacing-12,12px)]">
                <Skeleton className="size-[44px] flex-none rounded-[22px]"/>
                <div className={textColumnClassName}>
                    <div className={variantStyle.nameSkeletonClassName}>
                        <Skeleton className="h-[16px] w-[110px] rounded-[4px]"/>
                    </div>
                    <div className="py-[3px]">
                        <Skeleton className="h-[14px] w-[160px] max-w-full rounded-[4px]"/>
                    </div>
                </div>
            </div>
            <span className={`${linkBadgeClassName} ${variantStyle.linkClassName}`}>{linkLabel}</span>
        </div>
    );
}
