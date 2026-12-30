'use client';

import {useId} from "react";
import {usePathname} from "next/navigation";
import Img from "@/components/Img";
import CenterModal from "@/components/app/CenterModal";
import {dialogPanelClassName, dialogTitleClassName, modalButtonClassName, modalPrimaryButtonClassName, stateModalButtonRowClassName, stateModalDescriptionClassName, stateModalPanelClassName, stateModalTitleClassName} from "@/components/app/DoneModalParts";

const secondaryButtonClassName = `${modalButtonClassName} border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] font-semibold text-[color:var(--prot-color-text-muted-contrast)] disabled:cursor-default dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]`;

const primaryButtonClassName = `${modalButtonClassName} ${modalPrimaryButtonClassName} drop-shadow-[0px_6px_8px_rgba(245,67,54,0.15)] disabled:cursor-default dark:drop-shadow-none`;

export default function ConfirmModal({isOpen, onClose, title, description = null, confirmLabel, onConfirm, isConfirmDisabled = false, cancelLabel, onCancel, isDestructive = false, isStacked = false, isPlain = false, children}) {
    const titleId = useId();
    // 대표 웹 시안의 확인·알림 창은 아이콘이 없고 버튼 두 개를 글자 폭으로 오른쪽에 둔다
    const isOwner = usePathname().startsWith('/owner');
    const confirmButton = <button type="button" onClick={onConfirm} disabled={isConfirmDisabled} className={isDestructive ? secondaryButtonClassName : primaryButtonClassName}>{confirmLabel}</button>;
    const cancelButton = cancelLabel === null ? null : <button type="button" onClick={onCancel} className={isDestructive ? primaryButtonClassName : secondaryButtonClassName}>{cancelLabel}</button>;

    const modal = (
        <CenterModal
            isOpen={isOpen}
            onClose={onClose}
            closeOnDimClick
            dimClassName="bg-[rgba(0,0,0,0.65)]"
            labelledBy={titleId}
            panelClassName={isPlain ? stateModalPanelClassName : dialogPanelClassName}
        >
            {!isPlain && !isOwner && (
                <span className="flex size-[48px] items-center justify-center rounded-[var(--prot-shared-cornerradius-48,48px)] bg-[var(--prot-color-brand-primary-alpha-8)] p-[13px] dark:bg-[var(--prot-dark-surface-elevated)]">
                    <Img className="flex-none" src="/images/app-common/icon_alert.svg" width={22} height={22} alt=""/>
                </span>
            )}
            <div className="flex w-full flex-col gap-[8px]">
                <h2 id={titleId} className={isPlain ? stateModalTitleClassName : dialogTitleClassName}>{title}</h2>
                {description !== null && <p className={isPlain ? `whitespace-pre-line ${stateModalDescriptionClassName}` : "font-normal break-keep whitespace-pre-line text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]"}>{description}</p>}
            </div>
            {children}
            <div className={isStacked || cancelLabel === null ? 'flex w-full flex-col gap-[8px]' : isOwner ? 'flex w-full justify-end gap-[8px] [&>button]:h-[40px] [&>button]:px-[18px]' : stateModalButtonRowClassName}>
                {isDestructive ? <>{confirmButton}{cancelButton}</> : <>{cancelButton}{confirmButton}</>}
            </div>
        </CenterModal>
    );

    // 대표 웹 시안의 창 폭은 460px 이다 (바깥 여백 24px 씩)
    return isOwner ? <div className="[--app-max-width:508px]">{modal}</div> : modal;
}
