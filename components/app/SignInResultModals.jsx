'use client';

import {useId} from "react";
import Link from "next/link";
import ThemeImg from "@/components/ThemeImg";
import CenterModal from "@/components/app/CenterModal";
import {disabledPrimaryButtonClassName, secondaryButtonClassName} from "@/components/app/commonClassNames";
import {StateModalHeading, modalButtonClassName, modalPrimaryButtonClassName, stateModalButtonRowClassName, stateModalPanelClassName} from "@/components/app/DoneModalParts";
import {handOverVerifiedContact} from "@/hooks/useContactVerification";
import {formatKoreanDate} from "@/lib/util/utils";

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

const secondaryTextClassName = 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const backButtonClassName = `${modalButtonClassName} ${secondaryButtonClassName}`;

const confirmButtonClassName = `${modalButtonClassName} ${modalPrimaryButtonClassName}`;

function ResultBadge({src, darkSrc, iconSize}) {
    return (
        <span className="flex size-[72px] flex-none items-center justify-center rounded-[var(--prot-shared-cornerradius-72,72px)] bg-[linear-gradient(135deg,#f54336_0%,#d62c20_100%)] shadow-[0px_12px_28px_0px_rgba(245,67,54,0.25)] dark:bg-none dark:bg-[var(--prot-dark-background-secondary)] dark:shadow-none">
            <ThemeImg className="flex-none" src={src} darkSrc={darkSrc} width={iconSize} height={iconSize} alt=""/>
        </span>
    );
}

export function NotRegisteredModal({isOpen, onClose, contact, signUpPath = '/sign-up'}) {
    const titleId = useId();

    return (
        <CenterModal isOpen={isOpen} onClose={onClose} closeOnDimClick dimClassName="bg-[rgba(0,0,0,0.65)]" labelledBy={titleId} panelClassName={stateModalPanelClassName}>
            <ResultBadge src="/images/app-sign-in/icon_question.svg" darkSrc="/images/app-sign-in/icon_question_dark.svg" iconSize={68}/>
            <StateModalHeading titleId={titleId} title="가입된 정보가 없어요" gapClassName="gap-[8px]">휴대번호로 가입하여 프로티를 시작해주세요!</StateModalHeading>

            <div className={stateModalButtonRowClassName}>
                <button type="button" onClick={onClose} className={backButtonClassName}>뒤로가기</button>
                <Link href={signUpPath} replace onClick={() => handOverVerifiedContact(contact)} className={confirmButtonClassName}>회원가입</Link>
            </div>
        </CenterModal>
    );
}

export function AccountRestoreModal({isOpen, onClose, withdrawnUser, onRestore, isRestoring}) {
    const titleId = useId();

    return (
        <CenterModal isOpen={isOpen} onClose={onClose} closeOnDimClick dimClassName="bg-[rgba(0,0,0,0.65)]" labelledBy={titleId} panelClassName={stateModalPanelClassName}>
            <ResultBadge src="/images/app-sign-in/icon_history_restore.svg" darkSrc="/images/app-sign-in/icon_history_restore_dark.svg" iconSize={36}/>
            <StateModalHeading titleId={titleId} title="기존 계정을 복구할까요?" gapClassName="gap-[8px]">회원 탈퇴 후 7일 동안 재가입할 수 없어요</StateModalHeading>

            {withdrawnUser && (
                <div className="w-full rounded-[var(--prot-shared-cornerradius-14,14px)] bg-[var(--prot-color-surface-canvas)] px-[20px] pt-[16px] pb-[12.33px] dark:bg-[var(--prot-dark-background-secondary)]">
                    <p className={`truncate font-bold ${bodySmallClassName} text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]`}>{withdrawnUser.nickname ?? withdrawnUser.name}</p>
                    <p className={`-mt-[1px] truncate font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>
                        {`${formatKoreanDate(withdrawnUser.created_at)} 가입${withdrawnUser.center_name === null ? '' : `, ${withdrawnUser.center_name}`}`}
                    </p>
                </div>
            )}

            <div className={stateModalButtonRowClassName}>
                <button type="button" onClick={onClose} className={backButtonClassName}>뒤로가기</button>
                <button type="button" onClick={onRestore} disabled={isRestoring} className={`${modalButtonClassName} disabled:cursor-default ${isRestoring ? disabledPrimaryButtonClassName : modalPrimaryButtonClassName}`}>복구하기</button>
            </div>
        </CenterModal>
    );
}
