'use client';

import Link from "next/link";
import ThemeImg from "@/components/ThemeImg";
import OwnerHeaderSearch from "@/components/owner/OwnerHeaderSearch";
import useOwnerCenterUsable from "@/hooks/useOwnerCenterUsable";

// 대표 웹 머리줄. Figma PROT / Search (Theme=Light/Dark, Kind=Search 7) 인스턴스
// Figma 는 검색칸과 설정 버튼 묶음을 머리줄 아래쪽에 붙여(아래로 1.17px 넘침) 그렸는데, 머리줄 아래 선에 닿아 보여서 머리줄 세로 가운데에 둔다 (사용자 지시 11-30)
// 검색칸은 회원, 트레이너를 이름으로 찾아 검색칸 아래에 결과 목록을 펼친다 (OwnerHeaderSearch. 결과 화면이 Figma 에 없어 정한 기본안, 정해야할것 대표-9)
// 설정 버튼은 Figma 가 테두리 안쪽에 아이콘을 9px 띄워 그렸다. CSS 테두리 1px 가 더해지므로 안쪽 여백은 8px 이다
// 이동: 설정 /owner/settings (1:14584)
// 시작 가이드 코치마크가 짚는 요소를 이 머리줄 아래로 스크롤할 때 머리줄 아래 끝을 잰다 (data-owner-top-bar, OwnerGuideTour)
// 이용요금을 결제하지 않아 이용할 수 없는 센터는 요금 결제 화면만 열 수 있어 검색칸과 설정 버튼을 그리지 않는다 (OwnerUsageGuard)
//   화면을 열고 센터 정보를 처음 받는 동안에도 그리지 않는다. 받기 전에 그리면 이용할 수 없는 센터에서 잠깐 보였다가 사라진다 (왼쪽 메뉴와 같다, useOwnerCenterUsable)
export default function OwnerTopBar() {
    const isCenterUsable = useOwnerCenterUsable();

    return (
        <header data-owner-top-bar className="sticky top-0 z-10 flex h-[64px] flex-none items-center justify-end border-b-[0.667px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] pr-[26.81px] dark:border-[var(--prot-dark-border-control)] dark:bg-[var(--prot-dark-surface-elevated)]">
            {isCenterUsable && (
                <div className="flex w-[340px] items-center gap-[var(--prot-shared-itemspacing-8,8px)]">
                    <OwnerHeaderSearch/>
                    <Link
                        href="/owner/settings"
                        aria-label="설정"
                        className="flex size-[38px] flex-none items-center justify-center rounded-[var(--prot-icon-button-cornerradius-10,10px)] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-canvas)] p-[8px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-secondary)]"
                    >
                        <ThemeImg className="size-[20px] flex-none" src="/images/owner-nav/icon_settings.svg" darkSrc="/images/owner-nav/icon_settings_dark.svg" width={20} height={20} alt=""/>
                    </Link>
                </div>
            )}
        </header>
    );
}
