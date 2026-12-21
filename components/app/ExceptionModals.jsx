'use client';

import {useId} from "react";
import CenterModal from "@/components/app/CenterModal";

const panelClassName = 'flex flex-col gap-[16px] rounded-[var(--prot-shared-cornerradius-24,24px)] bg-[var(--prot-color-text-inverse)] p-[24px] dark:bg-[var(--prot-dark-background-main)]';

const titleClassName = 'text-center font-bold break-keep text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const descriptionClassName = 'text-center font-normal break-keep text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const buttonClassName = 'flex h-[48px] w-full cursor-pointer items-center justify-center rounded-[var(--prot-shared-cornerradius-14,14px)] bg-[var(--prot-color-brand-primary)] px-[8px] text-center font-semibold whitespace-nowrap text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]';

export function NoticeModal({isOpen, onClose, closeOnDimClick = true, title, description = null, buttonLabel = '확인', onConfirm = onClose}) {
    const titleId = useId();

    return (
        <CenterModal isOpen={isOpen} onClose={onClose} closeOnDimClick={closeOnDimClick} dimClassName="bg-[rgba(0,0,0,0.65)]" labelledBy={titleId} panelClassName={panelClassName}>
            <div className="flex flex-col gap-[8px]">
                <h2 id={titleId} className={titleClassName}>{title}</h2>
                {description !== null && <p className={descriptionClassName}>{description}</p>}
            </div>
            <button type="button" onClick={onConfirm} className={buttonClassName}>{buttonLabel}</button>
        </CenterModal>
    );
}

export function BookingTimeConflictModal({isOpen, onClose}) {
    return (
        <NoticeModal
            isOpen={isOpen}
            onClose={onClose}
            closeOnDimClick
            title="선택한 시간에 예약할 수 없어요"
            description={<>다른 회원이 먼저 예약했거나 일정이 변경됐어요.<br/>다른 시간을 선택해 주세요.</>}
            buttonLabel="다른 시간 선택"
            onConfirm={onClose}
        />
    );
}

export function SessionExpiredModal({isOpen, onLogin}) {
    return (
        <NoticeModal
            isOpen={isOpen}
            onClose={onLogin}
            closeOnDimClick={false}
            title="다시 로그인해 주세요"
            description={<>안전한 이용을 위해 로그인이 만료됐어요.<br/>다시 로그인하면 서비스를 계속 이용할 수 있어요.</>}
            buttonLabel="로그인"
            onConfirm={onLogin}
        />
    );
}
