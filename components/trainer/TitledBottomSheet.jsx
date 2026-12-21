'use client';

import {useId} from "react";
import ThemeImg from "@/components/ThemeImg";
import BottomSheet from "@/components/app/BottomSheet";
import SheetHandle from "@/components/app/SheetHandle";
import {bodySmallClassName, primaryTextClassName, secondaryTextClassName} from "@/components/trainer/trainerClassNames";

const panelClassName = 'rounded-tl-[33.136px] rounded-tr-[33.136px] bg-[var(--prot-color-surface-default)] pt-[34px] pb-[env(safe-area-inset-bottom)] drop-shadow-[0px_16.568px_27.614px_rgba(23,23,23,0.16)] dark:bg-[var(--prot-dark-background-main)] dark:drop-shadow-none';

export default function TitledBottomSheet({isOpen, onClose, title, description = null, children}) {
    const titleId = useId();

    return (
        <BottomSheet isOpen={isOpen} onClose={onClose} dimClassName="bg-[rgba(0,0,0,0.45)]" labelledBy={titleId} panelClassName={panelClassName}>
            <SheetHandle onClose={onClose} className="top-[6px]"/>

            <div className="flex flex-col gap-[4px] px-[22px]">
                <div className="flex items-start gap-[12px]">
                    <h2 id={titleId} className={`min-w-0 flex-1 font-extrabold text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] ${primaryTextClassName}`}>{title}</h2>
                    <button type="button" onClick={onClose} aria-label="닫기" className="relative mt-[2px] block size-[21.994px] flex-none cursor-pointer touch-target">
                        <ThemeImg className="size-[21.994px] max-w-none" src="/images/trainer-common/icon_close.svg" darkSrc="/images/trainer-common/icon_close_dark.svg" width={22} height={22} alt=""/>
                    </button>
                </div>
                {description !== null && <p className={`font-normal wrap-anywhere ${bodySmallClassName} ${secondaryTextClassName}`}>{description}</p>}
            </div>

            {children}
        </BottomSheet>
    );
}
