'use client';

import {useId} from "react";
import Link from "next/link";
import CenterModal from "@/components/app/CenterModal";
import {labelClassName} from "@/components/trainer/LessonRecordParts";
import {modalButtonClassName, modalPrimaryButtonClassName, stateModalTitleClassName} from "@/components/app/DoneModalParts";

// 수업을 시작하거나 끝내기 전에 묻는 가운데 모달. Figma 수정본 수업 조기 종료 확인(1:12125), 다크(31:28279) 342x230 기준
// 수업시작확정(1:12119, 다크 31:27722), 수업 시작 시도 · 예약 시간이 지난 경우(1005:22271, LessonStartMissedModal)와 틀(제목과 설명, 응답, 보조 동작)이 같고 문구만 다르다
// Figma 프로토타입: 가운데에 띄운다(CENTER, DISSOLVE 0.3초 EASE_OUT). 딤은 검정 45% 다. 예정 시간까지 대기는 모달을 닫는다(CLOSE)
// Figma 는 딤을 눌러도 닫히지 않지만(배경 클릭 NONE), 닫아도 잃는 것이 없어서 모바일 앱처럼 딤을 누르면 예정 시간까지 대기와 같이 닫는다 (퍼블리싱 결정 트레이너앱)

// PROT / Button (Kind=Primary, Size=Large). 가운데 모달 버튼에 그림자만 더한다. 다크 시안은 그림자가 없다
const confirmButtonClassName = `w-full ${modalButtonClassName} ${modalPrimaryButtonClassName} drop-shadow-[0px_6px_8px_rgba(245,67,54,0.2)] dark:drop-shadow-none`;

// isOpen: 열림 여부, onClose: 닫기
// title: 제목, children: 제목 아래 두 줄 문구, confirmLabel: 주 버튼 문구, confirmHref: 주 버튼이 가는 주소
// replaceOnConfirm: 주 버튼 이동이 흐름을 끝내는 이동이면 true (기록을 바꿔서 뒤로가기로 이 화면에 돌아오지 않게 한다)
// onConfirm: 주 버튼이 이동 대신 할 일 (수업 종료하기처럼 API 를 부를 때). 주면 confirmHref 대신 버튼이 된다, isConfirmDisabled: 주 버튼을 누를 수 없는 동안
// cancelLabel: 닫는 버튼 문구. Figma 는 '예정 시간까지 대기' 이고, 예정 시간이 지난 수업은 '닫기' 를 넘긴다 (정해야할것 트레이너연동-18)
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
                {/* 보조 동작. Figma 는 누르는 영역이 44px 인 줄이다 */}
                <button type="button" onClick={onClose} className={`flex min-h-[44px] w-full cursor-pointer items-center justify-center font-medium whitespace-nowrap text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)] ${labelClassName}`}>{cancelLabel}</button>
            </div>
        </CenterModal>
    );
}
