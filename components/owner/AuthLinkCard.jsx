import Link from "next/link";
import Img from "@/components/Img";
import {bodySmallClassName, secondaryTextClassName} from "@/components/owner/ownerClassNames";

export default function AuthLinkCard({href, text, actionText, className = ''}) {
    return (
        <Link href={href} className={`flex h-[46px] items-center rounded-[12px] bg-[var(--prot-color-surface-canvas)] pr-[8.62px] pl-[14px] dark:bg-[var(--prot-dark-background-secondary)] ${className}`}>
            <Img className="size-[18px] flex-none" src="/images/owner-auth/icon_building.svg" width={18} height={18} alt=""/>
            <span className={`mb-[1.32px] ml-[10px] min-w-0 flex-1 truncate font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>{text}</span>
            <span className={`mb-[1.32px] ml-[8px] flex-none font-bold whitespace-nowrap ${bodySmallClassName} text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)]`}>{actionText}</span>
        </Link>
    );
}
