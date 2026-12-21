'use client';

import {useId} from "react";
import Link from "next/link";
import CenterModal from "@/components/app/CenterModal";

export default function LessonEndedModal({isOpen, onClose, trainerName, conversationId}) {
    const titleId = useId();

    return (
        <CenterModal
            isOpen={isOpen}
            onClose={onClose}
            closeOnDimClick
            dimClassName="bg-[rgba(0,0,0,0.45)]"
            labelledBy={titleId}
            panelClassName="flex flex-col items-center gap-[20px] rounded-[var(--prot-shared-cornerradius-20,20px)] bg-[var(--prot-color-surface-default)] px-[24px] pt-[24px] pb-[16px] drop-shadow-[0px_20px_25px_rgba(23,23,23,0.18)] dark:bg-[var(--prot-dark-background-main)] dark:drop-shadow-none"
        >
            <div className="flex w-full flex-col items-center gap-[6px] text-center wrap-anywhere">
                <h2 id={titleId} className="font-semibold text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">PT 수업이 끝났어요</h2>
                <p className="font-normal text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">
                    {`${trainerName} 트레이너가 수업을 종료했어요.`}
                    <br/>
                    메시지에서 수업 만족도를 알려주세요.
                </p>
            </div>

            <div className="flex w-full flex-col items-center gap-[4px]">
                <Link href={`/messages/${conversationId}`} onClick={onClose} className="flex h-[48px] w-full items-center justify-center rounded-[100px] bg-[var(--prot-color-brand-primary)] px-[8px] font-semibold whitespace-nowrap text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] text-[color:var(--prot-color-surface-default)] drop-shadow-[0px_6px_8px_rgba(106,106,106,0.2)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] dark:drop-shadow-none">
                    트레이너 메시지
                </Link>
                <button type="button" onClick={onClose} className="flex min-h-[44px] w-full cursor-pointer items-center justify-center font-medium whitespace-nowrap text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">
                    예정 시간까지 대기
                </button>
            </div>
        </CenterModal>
    );
}
