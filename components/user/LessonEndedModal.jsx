'use client';

import {useId} from "react";
import Link from "next/link";
import CenterModal from "@/components/app/CenterModal";

/*
 * 트레이너가 수업을 끝냈다고 알리는 회원앱 가운데 모달. Figma 수업종료확정모달(1:8269, 다크 31:25101) 342px 기준 (PROT / Dialog, Kind=Dialog 3)
 * [트레이너 메시지]는 Figma 대로 그 트레이너와의 대화(메시지 · 김민수 트레이너 · 수업 종료 860:21314, /messages/{id})로 간다. 대화의 수업 종료 카드에서 만족도를 남긴다
 * [예정 시간까지 대기]는 모달을 닫는다(CLOSE). 문구는 Figma 그대로다 (정해야할것 회원-3)
 * 입력이 없고 닫아도 잃는 것이 없어서 딤을 눌러도 닫는다 (퍼블리싱 결정 겹쳐 띄우는 화면)
 * TODO: Figma 에 이 모달을 띄우는 연결이 없어 아직 어느 화면에도 붙이지 않았다. 띄우는 때와 화면을 정하면 거기서 연다 (정해야할것 회원-3)
 */

// isOpen: 열림 여부, onClose: 닫기, trainerName: 수업을 끝낸 트레이너 이름, conversationId: 그 트레이너와의 대화 id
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
            {/* 트레이너 이름은 API 값이라 길면 줄을 바꾼다 */}
            <div className="flex w-full flex-col items-center gap-[6px] text-center wrap-anywhere">
                <h2 id={titleId} className="font-semibold text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">PT 수업이 끝났어요</h2>
                <p className="font-normal text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">
                    {`${trainerName} 트레이너가 수업을 종료했어요.`}
                    <br/>
                    메시지에서 수업 만족도를 알려주세요.
                </p>
            </div>

            <div className="flex w-full flex-col items-center gap-[4px]">
                {/* PROT / Button (Kind=Primary, Size=Large) */}
                <Link href={`/messages/${conversationId}`} onClick={onClose} className="flex h-[48px] w-full items-center justify-center rounded-[100px] bg-[var(--prot-color-brand-primary)] px-[8px] font-semibold whitespace-nowrap text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] text-[color:var(--prot-color-surface-default)] drop-shadow-[0px_6px_8px_rgba(106,106,106,0.2)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] dark:drop-shadow-none">
                    트레이너 메시지
                </Link>
                {/* Figma 보조 동작 줄(44px)을 누르는 영역으로 둔다 */}
                <button type="button" onClick={onClose} className="flex min-h-[44px] w-full cursor-pointer items-center justify-center font-medium whitespace-nowrap text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">
                    예정 시간까지 대기
                </button>
            </div>
        </CenterModal>
    );
}
