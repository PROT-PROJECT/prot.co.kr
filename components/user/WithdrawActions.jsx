'use client';

import {useState} from "react";
import {fixedBottomClassName} from "@/components/app/commonClassNames";
import WithdrawModal from "@/components/user/WithdrawModal";
import useGoBack from "@/hooks/useGoBack";

const buttonClassName = 'flex h-[48px] min-w-0 cursor-pointer items-center justify-center rounded-[100px] text-center whitespace-nowrap';

export default function WithdrawActions({withdrawReason}) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const goBack = useGoBack('/mypage');

    return (
        <>
            <div className={`${fixedBottomClassName} bg-[var(--prot-color-supporting-fcfcfc)] pt-[12px] pb-[calc(24px+env(safe-area-inset-bottom))] dark:bg-[var(--prot-dark-background-main)]`}>
                <div className="grid grid-cols-[132fr_210fr] gap-[8px] pr-[19.81px] pl-[20.19px]">
                    <button type="button" onClick={goBack} className={`${buttonClassName} border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[9px] font-semibold text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] text-[color:var(--prot-color-text-muted-contrast)] dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]`}>취소하기</button>
                    <button type="button" aria-haspopup="dialog" aria-expanded={isModalOpen} onClick={() => setIsModalOpen(true)} className={`${buttonClassName} bg-[var(--prot-color-brand-primary)] px-[8px] font-semibold text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] text-[color:var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]`}>탈퇴하기</button>
                </div>
            </div>

            <WithdrawModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} withdrawReason={withdrawReason}/>
        </>
    );
}
