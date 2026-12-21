'use client';

import {useRef, useState} from "react";
import Link from "next/link";
import Img from "@/components/Img";
import ThemeImg from "@/components/ThemeImg";
import useOverlayLock from "@/hooks/useOverlayLock";
import {openEasingClassName} from "@/components/app/overlayEasing";

const iconButtonClassName = 'flex size-[56px] flex-none items-center justify-center rounded-[var(--prot-shared-cornerradius-56-000003814697266,56px)] bg-[var(--prot-color-surface-default)] drop-shadow-[0px_2px_6px_rgba(51,51,51,0.25)] dark:bg-[var(--prot-dark-surface-elevated)] dark:drop-shadow-none';

const labelClassName = 'text-right font-medium whitespace-nowrap text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-color-text-inverse)] dark:text-[color:var(--prot-dark-text-secondary)]';

const itemClassName = `flex cursor-pointer items-center justify-end gap-[8px] transition-[opacity,translate] duration-300 ${openEasingClassName}`;

const closedOffsetClassNames = {
    requests: 'translate-y-0',
    ptRequest: 'translate-y-[54px]',
    consult: 'translate-y-[27px]',
};

export default function PtFabMenu() {
    const [isOpen, setIsOpen] = useState(false);
    const menuRef = useRef(null);
    useOverlayLock(isOpen, menuRef, () => setIsOpen(false));

    return (
        <>
            <div onClick={() => setIsOpen(false)} className={`fixed inset-0 z-40 mx-auto max-w-[var(--app-max-width)] bg-[var(--prot-color-supporting-000000-alpha-65)] transition-[opacity,visibility] duration-300 ${openEasingClassName} dark:bg-[rgba(19,19,19,0.65)] ${isOpen ? 'visible opacity-100' : 'invisible opacity-0'}`}/>

            <div className="pointer-events-none fixed inset-x-0 bottom-0 z-50 mx-auto flex max-w-[var(--app-max-width)] justify-end pr-[24px] pb-[calc(24px+env(safe-area-inset-bottom))]">
                <div className="flex flex-col items-end gap-[12px]">
                    <nav ref={menuRef} tabIndex={-1} aria-label="PT 메뉴" className={`pointer-events-auto flex flex-col items-end gap-[12px] outline-none ${isOpen ? 'visible' : 'invisible transition-[visibility] duration-300'}`}>
                            <Link href="/pt/requests" className={`${itemClassName} ${isOpen ? 'translate-y-0 opacity-100' : `${closedOffsetClassNames.requests} opacity-0`}`}>
                                <span className={labelClassName}>신청 내역</span>
                                <span className={`${iconButtonClassName} px-[16.8px] py-[14.4px]`}>
                                    <Img className="flex-none" src="/images/user-pt/icon_requests.svg" width={22.4} height={27.2} alt=""/>
                                </span>
                            </Link>
                            <Link href="/trainers" className={`${itemClassName} ${isOpen ? 'translate-y-0 opacity-100' : `${closedOffsetClassNames.ptRequest} opacity-0`}`}>
                                <span className={labelClassName}>PT 신청</span>
                                <span className={`${iconButtonClassName} px-[16px] py-[14.8px]`}>
                                    <Img className="h-[26.4001px] w-[24px] flex-none" src="/images/user-pt/icon_pt_request.svg" width={24} height={26} alt=""/>
                                </span>
                            </Link>
                            <Link href="/pt/consult" className={`${itemClassName} ${isOpen ? 'translate-y-0 opacity-100' : `${closedOffsetClassNames.consult} opacity-0`}`}>
                                <span className={labelClassName}>상담 신청</span>
                                <span className="relative size-[56px] flex-none">
                                    <Img className="absolute -top-[10px] -left-[12px] max-w-none dark:hidden" src="/images/user-pt/fab_consult.svg" width={80} height={80} alt=""/>
                                    <Img className="absolute inset-0 hidden dark:block" src="/images/user-pt/fab_consult_dark.svg" width={56} height={56} alt=""/>
                                </span>
                            </Link>
                    </nav>
                    <button
                        type="button"
                        aria-label={isOpen ? 'PT 메뉴 닫기' : 'PT 메뉴 열기'}
                        aria-expanded={isOpen}
                        onClick={() => setIsOpen(!isOpen)}
                        className="pointer-events-auto flex size-[56px] cursor-pointer items-center justify-center rounded-[var(--prot-shared-cornerradius-56-000003814697266,56px)] bg-[var(--prot-color-brand-primary)] p-[13.263px] drop-shadow-[0px_5.895px_7.368px_rgba(245,67,54,0.25)] dark:bg-[var(--prot-dark-brand-primary)] dark:drop-shadow-none"
                    >
                        <ThemeImg className="flex-none" src="/images/user-pt/icon_fab_plus.svg" darkSrc="/images/user-pt/icon_fab_plus_dark.svg" width={29.4737} height={29.4737} alt=""/>
                    </button>
                </div>
            </div>
        </>
    );
}
