import Link from "next/link";
import Img from "@/components/Img";
import EmptyNotice from "@/components/app/EmptyNotice";

export default function EmptyNoticeLink({href, className = '', children}) {
    return (
        <Link href={href} className={`relative flex cursor-pointer items-center gap-[3px] touch-target ${className}`}>
            <span className="text-center font-semibold whitespace-nowrap text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)]">{children}</span>
            <Img className="flex-none" src="/images/app-common/icon_chevron_right_brand.svg" width={18} height={18} alt=""/>
        </Link>
    );
}

export function EmptyNoticeWithLink({notice, href, linkLabel, className = '', isCentered = false}) {
    return (
        <div className={`flex flex-col gap-[16px] ${isCentered ? 'items-center text-center' : 'items-start'} ${className}`}>
            <EmptyNotice>{notice}</EmptyNotice>
            <EmptyNoticeLink href={href}>{linkLabel}</EmptyNoticeLink>
        </div>
    );
}
