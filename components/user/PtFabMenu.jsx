'use client';

import {useRef, useState} from "react";
import Link from "next/link";
import Img from "@/components/Img";
import ThemeImg from "@/components/ThemeImg";
import useOverlayLock from "@/hooks/useOverlayLock";
import {openEasingClassName} from "@/components/app/overlayEasing";

// 마이피티 오른쪽 아래 + 버튼과 펼친 메뉴. Figma 마이피티(1:6119) 의 floating 이 접힌 모습, 마이피티(1:6634) 가 펼친 모습이다
// Figma 는 + 버튼(31:50448)을 누르면 1:6634 로, 1:6634 의 + 버튼(31:50456)을 누르면 1:6119 로 이동(SMART_ANIMATE 0.3초)한다
// 두 프레임은 딤과 메뉴만 다른 같은 화면이라 화면 이동이 아니라 화면 안 상태로 펼치고 접는다
// SMART_ANIMATE(0.3초, 펼칠 때 접을 때 모두 EASE_OUT)는 Figma 가 이름이 같은 레이어끼리 잇는 대로 옮긴다
// PT 신청 줄은 + 버튼 위 82px → 136px, 상담 신청 줄은 41px → 68px 로 올라오며 나타나고, 신청 내역 줄도 다른 두 줄처럼 올라오며 나타난다 (디자인 피드백. Figma 는 제자리). 딤은 제자리에서 나타난다
// 딤(1:6768)에는 Figma 연결이 없지만 바텀시트처럼 딤을 눌러도 접는다 (모바일 앱에서 기대하는 조작, 퍼블리싱 결정 마이피티). 펼친 동안 뒤 화면 스크롤과 누르기를 막는다
// 펼친 메뉴의 마이루틴(1:6770)은 Figma 에서 투명(opacity 0)이라 넣지 않았다
// 이동: 신청 내역 → 신청내역(1:6796, /pt/requests), PT 신청 → 트레이너 전체 탐색(1:7887, /trainers), 상담 신청 → 상담신청_회원(1:6850, /pt/consult)
// Figma 상담 신청은 아이콘 버튼(31:47319)에만 연결이 있지만 다른 두 줄처럼 글자까지 한 줄 전체를 누를 수 있게 했다

const iconButtonClassName = 'flex size-[56px] flex-none items-center justify-center rounded-[var(--prot-shared-cornerradius-56-000003814697266,56px)] bg-[var(--prot-color-surface-default)] drop-shadow-[0px_2px_6px_rgba(51,51,51,0.25)] dark:bg-[var(--prot-dark-surface-elevated)] dark:drop-shadow-none';

const labelClassName = 'text-right font-medium whitespace-nowrap text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-color-text-inverse)] dark:text-[color:var(--prot-dark-text-secondary)]';

const itemClassName = `flex cursor-pointer items-center justify-end gap-[8px] transition-[opacity,translate] duration-300 ${openEasingClassName}`;

// 접혔을 때 줄 자리. 펼친 자리에서 Figma 접힌 자리까지 아래로 내린 거리다
const closedOffsetClassNames = {
    requests: 'translate-y-[81px]',
    ptRequest: 'translate-y-[54px]',
    consult: 'translate-y-[27px]',
};

export default function PtFabMenu() {
    const [isOpen, setIsOpen] = useState(false);
    const menuRef = useRef(null);
    // 기기 뒤로가기는 + 버튼처럼 메뉴를 접는다
    useOverlayLock(isOpen, menuRef, () => setIsOpen(false));

    return (
        <>
            {/* 밝은 시안 딤은 검정 65%, 다크 시안은 #131313 65% (PROT/Dark/surface/scrim/65%) 다 */}
            <div onClick={() => setIsOpen(false)} className={`fixed inset-0 z-40 mx-auto max-w-[var(--app-max-width)] bg-[var(--prot-color-supporting-000000-alpha-65)] transition-[opacity,visibility] duration-300 ${openEasingClassName} dark:bg-[rgba(19,19,19,0.65)] ${isOpen ? 'visible opacity-100' : 'invisible opacity-0'}`}/>

            {/* 화면에 고정되는 버튼이라 PC 에서도 회원앱 폭 안 오른쪽 아래에 둔다 */}
            <div className="pointer-events-none fixed inset-x-0 bottom-0 z-50 mx-auto flex max-w-[var(--app-max-width)] justify-end pr-[24px] pb-[calc(24px+env(safe-area-inset-bottom))]">
                {/* 접힌 메뉴 자리가 뒤 화면을 가리지 않게 이 상자는 누르기를 통과시키고, 메뉴와 + 버튼만 누르기를 받는다 */}
                <div className="flex flex-col items-end gap-[12px]">
                    {/* 접혀 있어도 그려 두고 전환이 끝난 뒤 숨긴다. 펼칠 때 바로 보이게 해야 초점을 옮길 수 있다 */}
                    <nav ref={menuRef} tabIndex={-1} aria-label="PT 메뉴" className={`pointer-events-auto flex flex-col items-end gap-[12px] outline-none ${isOpen ? 'visible' : 'invisible transition-[visibility] duration-300'}`}>
                            <Link href="/pt/requests" className={`${itemClassName} ${isOpen ? 'translate-y-0 opacity-100' : `${closedOffsetClassNames.requests} opacity-0`}`}>
                                <span className={labelClassName}>신청 내역</span>
                                <span className={`${iconButtonClassName} px-[16.8px] py-[14.4px]`}>
                                    <Img className="flex-none" src="/images/user-pt/icon_requests.svg" width={22.4} height={27.2} alt=""/>
                                </span>
                            </Link>
                            <Link href="/trainers" className={`${itemClassName} ${isOpen ? 'translate-y-0 opacity-100' : `${closedOffsetClassNames.ptRequest} opacity-0`}`}>
                                <span className={labelClassName}>PT 신청</span>
                                <span className={`${iconButtonClassName} px-[16px] py-[14.8px]`}>
                                    {/* 높이만 소수라 next/image 가 한쪽만 바뀐 크기로 보고 경고한다. 속성은 정수로 두고 Figma 크기는 클래스로 준다 */}
                                    <Img className="h-[26.4001px] w-[24px] flex-none" src="/images/user-pt/icon_pt_request.svg" width={24} height={26} alt=""/>
                                </span>
                            </Link>
                            {/* 밝은 시안 상담 신청 버튼은 그림자까지 그린 80px 그림이라 56px 상자 밖으로 위 10px, 옆 12px 나온다. 다크 시안은 56px 그림이다 */}
                            <Link href="/pt/consult" className={`${itemClassName} ${isOpen ? 'translate-y-0 opacity-100' : `${closedOffsetClassNames.consult} opacity-0`}`}>
                                <span className={labelClassName}>상담 신청</span>
                                <span className="relative size-[56px] flex-none">
                                    <Img className="absolute -top-[10px] -left-[12px] max-w-none dark:hidden" src="/images/user-pt/fab_consult.svg" width={80} height={80} alt=""/>
                                    <Img className="absolute inset-0 hidden dark:block" src="/images/user-pt/fab_consult_dark.svg" width={56} height={56} alt=""/>
                                </span>
                            </Link>
                    </nav>
                    <button
                        type="button"
                        aria-label={isOpen ? 'PT 메뉴 닫기' : 'PT 메뉴 열기'}
                        aria-expanded={isOpen}
                        onClick={() => setIsOpen(!isOpen)}
                        className="pointer-events-auto flex size-[56px] cursor-pointer items-center justify-center rounded-[var(--prot-shared-cornerradius-56-000003814697266,56px)] bg-[var(--prot-color-brand-primary)] p-[13.263px] drop-shadow-[0px_5.895px_7.368px_rgba(245,67,54,0.25)] dark:bg-[var(--prot-dark-brand-primary)] dark:drop-shadow-none"
                    >
                        <ThemeImg className="flex-none" src="/images/user-pt/icon_fab_plus.svg" darkSrc="/images/user-pt/icon_fab_plus_dark.svg" width={29.4737} height={29.4737} alt=""/>
                    </button>
                </div>
            </div>
        </>
    );
}
