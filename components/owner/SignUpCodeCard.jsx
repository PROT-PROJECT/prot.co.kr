'use client';

import ThemeImg from "@/components/ThemeImg";
import {copyToClipboard} from "@/lib/util/utils";
import {bodySmallClassName} from "@/components/owner/ownerClassNames";

const inverseTextClassName = 'text-[color:var(--prot-color-text-inverse)] dark:text-[color:var(--prot-dark-text-secondary)]';

export default function SignUpCodeCard({code, issuedDate, label = 'HEALTH CLUB JOIN CODE', className = 'mt-[32.13px] shadow-[0px_12px_28px_0px_rgba(245,67,54,0.3)] dark:shadow-none'}) {
    return (
        <div className={`relative overflow-hidden rounded-[var(--prot-shared-cornerradius-20,20px)] bg-[var(--prot-color-brand-primary)] pt-[21px] pb-[16.67px] pl-[24px] dark:bg-[var(--prot-dark-background-secondary)] ${className}`}>
            <div className="pointer-events-none absolute inset-0 bg-[image:linear-gradient(180deg,rgba(255,255,255,0.6)_4.1667%,rgba(255,255,255,0)_4.1667%),linear-gradient(90deg,rgba(255,255,255,0.6)_4.1667%,rgba(255,255,255,0)_4.1667%)] opacity-10 dark:hidden"/>
            <p className={`relative font-bold opacity-80 ${bodySmallClassName} ${inverseTextClassName}`}>{label}</p>
            <p className={`relative mt-[9.33px] pr-[24px] text-[length:var(--prot-displaylarge-fontsize)] leading-[var(--prot-displaylarge-lineheight)] font-extrabold ${inverseTextClassName}`}>{code}</p>
            <div className="relative mt-[15.33px] flex items-start justify-between gap-[12px] pr-[24px]">
                <div className="min-w-0">
                    <p className="text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] font-normal text-[color:var(--prot-color-text-inverse)] opacity-63 dark:text-[#999] dark:opacity-100">발급일</p>
                    <p className={`mt-[3px] font-bold opacity-90 ${bodySmallClassName} ${inverseTextClassName}`}>{issuedDate}</p>
                </div>
                <button
                    type="button"
                    aria-label="헬스장 가입 코드 복사"
                    onClick={() => copyToClipboard(code)}
                    className="-mt-[1.15px] flex h-[38px] w-[73.48px] flex-none cursor-pointer items-center justify-center gap-[4px] rounded-[100px] bg-[var(--prot-color-surface-default-alpha-18)] px-[6.48px] py-[9px] backdrop-blur-[4px] dark:bg-[var(--prot-dark-surface-elevated)]"
                >
                    <ThemeImg className="size-[16px] flex-none" src="/images/owner-nav/icon_copy.svg" darkSrc="/images/owner-nav/icon_copy_dark.svg" width={16} height={16} alt=""/>
                    <span className="text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)] font-semibold whitespace-nowrap text-[color:var(--prot-color-surface-default)] dark:text-[color:var(--prot-dark-text-secondary)]">복사</span>
                </button>
            </div>
        </div>
    );
}
