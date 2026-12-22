'use client';

import {useId, useRef} from "react";
import ThemeImg from "@/components/ThemeImg";
import useDismissOnOutside from "@/hooks/useDismissOnOutside";
import {bodySmallClassName, labelSmallClassName, primaryTextClassName} from "@/components/owner/ownerClassNames";

// 대표 웹 표 행 오른쪽 더보기(⋯) 버튼과 펼치는 메뉴(PROT / Menu)의 틀
// 회원 행(UserRowMenu), 트레이너 행(TrainerRowMenu), 결제 행(PaymentReceiptMenu) 메뉴가 같이 쓰고, 메뉴 항목과 메뉴 폭, 정렬만 쓰는 쪽이 정한다
// Figma 에 더보기와 메뉴를 잇는 연결, 메뉴 자리가 없어서 더보기 바로 아래 4px 에 더보기 오른쪽 끝을 맞춰 펼친다. 전환은 넣지 않는다
// 메뉴 바깥을 누르거나 Esc 를 누르면 닫는다. Esc 로 닫으면 초점을 더보기로 돌린다 (useDismissOnOutside)

// 메뉴 항목 글자. 폭과 글자 정렬은 메뉴마다 Figma 값이 달라 쓰는 쪽이 더한다
// 색이 없는 묶음은 고른 항목을 다른 색으로 그리는 메뉴(대시보드 기간 목록)가 쓴다
export const rowMenuItemBaseClassName = 'cursor-pointer font-medium whitespace-nowrap';
const rowMenuItemTextClassName = `${rowMenuItemBaseClassName} ${primaryTextClassName}`;

// Body small(14px). 결제 증빙 출력 메뉴, 헬스장 바꾸기 메뉴
export const rowMenuItemClassName = `${rowMenuItemTextClassName} ${bodySmallClassName}`;

// Label small(12px). 회원 행, 트레이너 행 메뉴
// Figma 수정본은 PROT / Menu (Kind=Menu 1, 2) 의 둘째 항목부터(삭제하기, 수업일지 확인) 글자를 12px 로 바꾸고 첫 항목(수정하기)만 14px 로 남겼다
// 한 메뉴 안에서 글자 크기가 달라 두 메뉴 다섯 항목 중 셋이 쓰는 12px 로 맞췄다 (12-10 대조)
export const rowMenuSmallItemClassName = `${rowMenuItemTextClassName} ${labelSmallClassName}`;

// 항목 사이 구분선. Figma 안쪽 테두리라 높이에 들어가지 않는다
export const rowMenuDividerClassName = 'border-t-[0.5px] border-[var(--prot-color-text-primary-alpha-7)] dark:border-[var(--prot-dark-border-default)]';

// 펼친 메뉴 상자 (PROT / Menu). 자리는 쓰는 쪽이 정한다. 대표 웹 기간 목록(PeriodRangeFilter 의 PeriodPicker. 대시보드, 상담 신청, 결제 내역)도 같이 쓴다
// Figma 안쪽 테두리는 높이에 들어가지 않아서 여백(12px, 6px)에서 테두리 1px 를 뺀다
export const rowMenuPanelClassName = 'z-20 flex flex-col gap-[8px] rounded-[8px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[11px] py-[5px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-main)]';

// buttonLabel: 더보기 버튼 이름, menuLabel: 메뉴 이름, isOpen: 메뉴 열림, onOpen, onClose: 메뉴 열고 닫기
// buttonClassName: 더보기 버튼 모양, menuClassName: 메뉴마다 다른 폭, 정렬
// children: runAndClose => 메뉴 항목. runAndClose(action) 는 메뉴를 닫고 초점을 더보기로 옮긴 뒤 action 을 부른다
//   띄운 화면(모달, 패널)이 닫히면 초점이 더보기 버튼으로 돌아오게, 띄우기 전에 초점을 더보기로 옮겨 두는 것이다
export default function OwnerRowMenu({buttonLabel, menuLabel, isOpen, onOpen, onClose, buttonClassName, menuClassName = '', children}) {
    const wrapperRef = useRef(null);
    const buttonRef = useRef(null);
    const menuId = useId();
    useDismissOnOutside(isOpen, onClose, wrapperRef, buttonRef);

    const runAndClose = action => {
        onClose();
        buttonRef.current.focus();
        action();
    };

    return (
        <div ref={wrapperRef} className="relative flex-none">
            <button
                ref={buttonRef}
                type="button"
                aria-label={buttonLabel}
                aria-haspopup="menu"
                aria-expanded={isOpen}
                aria-controls={isOpen ? menuId : undefined}
                onClick={isOpen ? onClose : onOpen}
                className={buttonClassName}
            >
                <ThemeImg className="size-[16px]" src="/images/owner-common/icon_more.svg" darkSrc="/images/owner-common/icon_more_dark.svg" width={16} height={16} alt=""/>
            </button>

            {isOpen && (
                <div
                    id={menuId}
                    role="menu"
                    aria-label={menuLabel}
                    className={`absolute top-[calc(100%+4px)] right-0 ${rowMenuPanelClassName} ${menuClassName}`}
                >
                    {children(runAndClose)}
                </div>
            )}
        </div>
    );
}
