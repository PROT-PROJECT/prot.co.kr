'use client';

import {useId} from "react";
import BackButton from "@/components/app/BackButton";
import CenterModal from "@/components/app/CenterModal";
import {StateModalHeading, modalButtonClassName, modalPrimaryButtonClassName, stateModalButtonRowClassName, stateModalPanelClassName} from "@/components/app/DoneModalParts";
import {secondaryButtonClassName} from "@/components/app/commonClassNames";

// 머리줄, 배지, 큰 제목, 설명, 제목 달린 상자, 아래 버튼으로 된 화면.
// Figma 의 휴회(2186:50581), 동의 관리(2186:42341), 광고 수신(2186:42927), 건강정보와 수업 확인(2186:48711), 취소 규정(2186:47121) 시안이 같은 틀이다

export const flowPrimaryClassName = 'flex h-[48px] min-w-0 flex-1 cursor-pointer items-center justify-center rounded-full bg-[var(--prot-color-brand-primary)] font-bold text-white disabled:cursor-default disabled:opacity-40 dark:bg-[var(--prot-dark-brand-primary)]';
export const flowSecondaryClassName = 'flex h-[48px] min-w-0 flex-1 cursor-pointer items-center justify-center rounded-full border border-[var(--prot-color-supporting-0f172a-alpha-7)] font-bold disabled:cursor-default dark:border-[var(--prot-dark-border-default)]';
export const flowSubClassName = 'break-keep text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';
export const flowAccentClassName = 'relative cursor-pointer touch-target font-bold text-[color:var(--prot-color-text-accent-contrast)] dark:text-[#E25241]';
export const flowBoxClassName = 'rounded-[18px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[16px] py-[14px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]';

export default function FlowScreen({title, fallbackHref, onBack = null, badge = null, heading = null, description = null, footer = null, children}) {
    return (
        <div className="pb-[120px] text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">
            <header className="grid grid-cols-[1fr_auto_1fr] items-start px-[20px] pt-[8.33px]">
                <BackButton fallbackHref={fallbackHref} onBack={onBack} className="mt-[1.67px]"/>
                <h1 className="font-bold whitespace-nowrap text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)]">{title}</h1>
            </header>

            <main className="mt-[20px] flex flex-col gap-[16px] px-[20px]">
                {heading && (
                    <div>
                        {badge && <span className="inline-block rounded-full border border-[var(--prot-color-supporting-0f172a-alpha-7)] px-[10px] py-[2px] font-bold text-[length:var(--prot-caption-fontsize)] dark:border-[var(--prot-dark-border-default)]">{badge}</span>}
                        <h2 className="mt-[8px] break-keep wrap-anywhere font-extrabold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)]">{heading}</h2>
                        {description && <p className={`mt-[4px] ${flowSubClassName}`}>{description}</p>}
                    </div>
                )}
                {children}
            </main>

            {footer && <div className="fixed inset-x-0 bottom-0 mx-auto flex max-w-[var(--app-max-width)] gap-[8px] bg-[var(--prot-color-surface-default)] px-[20px] pt-[12px] pb-[calc(16px+env(safe-area-inset-bottom))] dark:bg-[var(--prot-dark-background-main)]">{footer}</div>}
        </div>
    );
}

// 시안은 묶음 제목이 상자 밖에 있다
export function FlowSection({title = null, children}) {
    return (
        <section>
            {title && <h3 className="mb-[8px] wrap-anywhere font-extrabold">{title}</h3>}
            <div className={flowBoxClassName}>{children}</div>
        </section>
    );
}

// 왼쪽 이름, 오른쪽 값. 값이 길면 줄을 바꾼다
export function FlowRow({label, value, isAccent = false}) {
    return (
        <div className="flex items-start justify-between gap-[12px] py-[3px]">
            <span className="max-w-[55%] flex-none wrap-anywhere text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">{label}</span>
            <span className={`min-w-0 break-keep wrap-anywhere text-right font-bold ${isAccent ? 'text-[#E25241]' : ''}`}>{value}</span>
        </div>
    );
}

// 가운데 안내 모달 (Figma 의 '저장 실패', '철회 완료', '휴회 / 한도 소진' 판). cancelLabel 이 없으면 버튼 하나다
// isStacked: 트레이너앱 시안(2186:55382)은 주 버튼 아래에 글자 버튼을 둔다
export function StateModal({isOpen, onClose, title, children, cancelLabel = null, onCancel, confirmLabel, onConfirm, isStacked = false}) {
    const titleId = useId();
    const cancelClassName = isStacked ? 'w-full font-semibold text-[color:var(--prot-color-text-muted-contrast)] dark:text-[color:var(--prot-dark-text-secondary)]' : secondaryButtonClassName;
    const cancelButton = cancelLabel && <button type="button" onClick={onCancel} className={`${modalButtonClassName} ${cancelClassName}`}>{cancelLabel}</button>;
    const confirmButton = <button type="button" onClick={onConfirm} className={`w-full ${modalButtonClassName} ${modalPrimaryButtonClassName}`}>{confirmLabel}</button>;

    return (
        <CenterModal isOpen={isOpen} onClose={onClose} closeOnDimClick dimClassName="bg-[rgba(0,0,0,0.65)]" labelledBy={titleId} panelClassName={stateModalPanelClassName}>
            <StateModalHeading titleId={titleId} title={title} gapClassName="gap-[8px]">{children}</StateModalHeading>
            <div className={cancelLabel && !isStacked ? stateModalButtonRowClassName : 'flex w-full flex-col'}>
                {isStacked ? <>{confirmButton}{cancelButton}</> : <>{cancelButton}{confirmButton}</>}
            </div>
        </CenterModal>
    );
}
