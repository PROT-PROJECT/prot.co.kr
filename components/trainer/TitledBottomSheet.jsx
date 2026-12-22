'use client';

import {useId} from "react";
import ThemeImg from "@/components/ThemeImg";
import BottomSheet from "@/components/app/BottomSheet";
import SheetHandle from "@/components/app/SheetHandle";
import {bodySmallClassName, primaryTextClassName, secondaryTextClassName} from "@/components/trainer/trainerClassNames";

/*
 * 트레이너앱에서 제목 오른쪽에 닫기 X 가 있는 바텀시트 틀 (손잡이, 제목과 X, 제목 아래 안내 문구)
 * 지난 수업 일지의 진행 확인 시트(Figma 수정본 1005:21055)와 예약 변경/취소 설정 시트(997:20540)의 위쪽 모양이고, Figma 에 없는 수업 상세 시트도 이 모양을 따른다
 * 딤(검정 45%)을 누르거나 끌어내리거나 손잡이, X 로 닫는다 (BottomSheet)
 */

// 시트 바탕. 제목은 시트 위 34px 에서 시작하고, 손잡이는 그 위 여백(시트 위 6px)에 놓는다. 밝은 시안은 아래로 진 그림자가 있고 다크 시안은 그림자가 없다
const panelClassName = 'rounded-tl-[33.136px] rounded-tr-[33.136px] bg-[var(--prot-color-surface-default)] pt-[34px] pb-[env(safe-area-inset-bottom)] drop-shadow-[0px_16.568px_27.614px_rgba(23,23,23,0.16)] dark:bg-[var(--prot-dark-background-main)] dark:drop-shadow-none';

// isOpen: 열림 여부, onClose: 닫기 (손잡이, X, 딤, 끌어내리기, 기기 뒤로가기), title: 시트 제목
// description: 제목 아래 안내 문구 (없으면 그리지 않는다. 회원 이름 같은 API 값이 길면 줄을 바꿔 다 보여준다), children: 안내 문구 아래 내용
export default function TitledBottomSheet({isOpen, onClose, title, description = null, children}) {
    const titleId = useId();

    return (
        <BottomSheet isOpen={isOpen} onClose={onClose} dimClassName="bg-[rgba(0,0,0,0.45)]" labelledBy={titleId} panelClassName={panelClassName}>
            {/* Figma 손잡이 누르는 영역(64x24)은 시트 위 6px 에 있다 */}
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
