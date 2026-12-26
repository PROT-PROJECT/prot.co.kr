'use client';

import {useState} from "react";
import Link from "next/link";
import {useQuery} from "@tanstack/react-query";
import ThemeImg from "@/components/ThemeImg";
import OwnerHeaderSearch from "@/components/owner/OwnerHeaderSearch";
import OwnerNotificationPanel from "@/components/owner/OwnerNotificationPanel";
import ownerNotificationsApi from "@/lib/api/owner/ownerNotificationsApi";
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

    const [isNotificationOpen, setIsNotificationOpen] = useState(false);
    // 1분마다 다시 받는다. 실패 알림은 띄우지 않는다
    const {data: summary} = useQuery({
        queryKey: ['owner', 'notifications', 'summary'],
        queryFn: () => ownerNotificationsApi.summary({skipAlert: true}).then(response => response.data.data),
        enabled: isCenterUsable !== null,
        refetchInterval: 60000,
    });

    return (
        <>
        <header data-owner-top-bar className="sticky top-0 z-10 flex h-[64px] flex-none items-center justify-end border-b-[0.667px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] pr-[26.81px] dark:border-[var(--prot-dark-border-control)] dark:bg-[var(--prot-dark-surface-elevated)]">
            {/* 알림은 이용이 끝난 지점에서도 본다 */}
            {isCenterUsable !== null && (
                <button type="button" aria-haspopup="dialog" aria-expanded={isNotificationOpen} onClick={() => setIsNotificationOpen(true)} className="mr-[16px] flex h-[38px] flex-none cursor-pointer items-center gap-[8px] font-bold text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">
                    알림
                    {summary?.unread_count > 0 && <span className="rounded-[8px] bg-[rgba(245,67,54,0.1)] px-[8px] py-[4px] text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-brand-primary)]">미확인 {summary.unread_count}</span>}
                </button>
            )}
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
        <OwnerNotificationPanel isOpen={isNotificationOpen} onClose={() => setIsNotificationOpen(false)} summary={summary}/>
        </>
    );
}
