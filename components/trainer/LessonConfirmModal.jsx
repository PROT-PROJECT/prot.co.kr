'use client';

import {useId} from "react";
import Link from "next/link";
import CenterModal from "@/components/app/CenterModal";
import {labelClassName} from "@/components/trainer/LessonRecordParts";
import {modalButtonClassName, modalPrimaryButtonClassName, stateModalTitleClassName} from "@/components/app/DoneModalParts";

const confirmButtonClassName = `w-full ${modalButtonClassName} ${modalPrimaryButtonClassName} drop-shadow-[0px_6px_8px_rgba(245,67,54,0.2)] dark:drop-shadow-none`;

export default function LessonConfirmModal({isOpen, onClose, title, children, confirmLabel, confirmHref, replaceOnConfirm = false, onConfirm, isConfirmDisabled = false, cancelLabel = '예정 시간까지 대기'}) {
    const titleId = useId();

    return (
        <CenterModal
            isOpen={isOpen}
            onClose={onClose}
            closeOnDimClick
            dimClassName="bg-[rgba(0,0,0,0.45)]"
            labelledBy={titleId}
            panelClassName="flex flex-col gap-[20px] rounded-[var(--prot-shared-cornerradius-20,20px)] bg-[var(--prot-color-surface-default)] px-[24px] pt-[24px] pb-[16px] text-center drop-shadow-[0px_20px_25px_rgba(23,23,23,0.18)] dark:bg-[var(--prot-dark-background-main)] dark:drop-shadow-none"
        >
            <div className="flex flex-col gap-[6px]">
                <h2 id={titleId} className={stateModalTitleClassName}>{title}</h2>
                <p className="font-normal text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-color-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">{children}</p>
            </div>
            <div className="flex flex-col gap-[4px]">
                {onConfirm ? (
                    <button type="button" onClick={onConfirm} disabled={isConfirmDisabled} className={`disabled:cursor-default ${confirmButtonClassName}`}>{confirmLabel}</button>
                ) : (
                    <Link href={confirmHref} replace={replaceOnConfirm} className={confirmButtonClassName}>{confirmLabel}</Link>
                )}
                <button type="button" onClick={onClose} className={`flex min-h-[44px] w-full cursor-pointer items-center justify-center font-medium whitespace-nowrap text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)] ${labelClassName}`}>{cancelLabel}</button>
            </div>
        </CenterModal>
    );
}
